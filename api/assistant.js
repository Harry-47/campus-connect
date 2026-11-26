// POST /api/assistant — Campus Assistant powered by Google Gemini.
// Runs on the server (Vercel function / Vite dev middleware), so GEMINI_API_KEY never reaches the browser.
import { buildSystemPrompt } from './_lib/knowledge.js'
import { getPlatformSnapshot, getUserContext } from './_lib/context.js'

const MAX_QUESTION = 500
const MAX_HISTORY = 8
const RATE_LIMIT = { max: 15, windowMs: 60_000 } // per user, per warm instance
const hits = new Map()

function rateLimited(userId) {
  const now = Date.now()
  const recent = (hits.get(userId) || []).filter((t) => now - t < RATE_LIMIT.windowMs)
  recent.push(now)
  hits.set(userId, recent)
  return recent.length > RATE_LIMIT.max
}

// Configured model first, then fast fallbacks. We move to the next model when one is missing (404),
// overloaded (429/5xx) or too slow (timeout), so a single bad model never breaks the assistant.
const MODELS = [...new Set([process.env.GEMINI_MODEL, 'gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-3.8-flash'].filter(Boolean))]
const MODEL_TIMEOUT_MS = 15_000
const RETRYABLE = new Set([404, 429, 500, 502, 503, 504])

async function askGemini(systemPrompt, contents) {
  let lastError
  for (const model of MODELS) {
    try {
      return await callModel(model, systemPrompt, contents)
    } catch (err) {
      lastError = err
      const retry = RETRYABLE.has(err.status) || err.name === 'TimeoutError' || err.name === 'AbortError'
      if (!retry) throw err
      console.warn(`[assistant] ${model} failed (${err.status || err.name}), trying next model`)
    }
  }
  throw lastError || new Error('No Gemini model available')
}

async function callModel(model, systemPrompt, contents) {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    signal: AbortSignal.timeout(MODEL_TIMEOUT_MS),
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents,
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 2048,
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: { answer: { type: 'STRING' }, suggestions: { type: 'ARRAY', items: { type: 'STRING' } } },
          required: ['answer', 'suggestions'],
        },
      },
    }),
  })
  if (!res.ok) {
    const err = new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 200)}`)
    err.status = res.status
    throw err
  }
  const data = await res.json()
  const raw = data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || ''
  const parsed = JSON.parse(raw.replace(/^```(json)?|```$/g, '').trim())
  return {
    answer: String(parsed.answer || '').trim(),
    suggestions: (parsed.suggestions || []).map(String).filter(Boolean).slice(0, 3),
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  if (!process.env.GEMINI_API_KEY) return res.status(500).json({ error: 'Assistant is not configured' })

  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '')
  if (!token) return res.status(401).json({ error: 'Please sign in to use the assistant' })

  const { message, history = [] } = req.body || {}
  const question = typeof message === 'string' ? message.trim() : ''
  if (!question) return res.status(400).json({ error: 'Ask a question first' })
  if (question.length > MAX_QUESTION) return res.status(400).json({ error: `Keep questions under ${MAX_QUESTION} characters` })

  try {
    const user = await getUserContext(token)
    if (!user) return res.status(401).json({ error: 'Your session expired — please sign in again' })
    if (rateLimited(user.id)) return res.status(429).json({ error: 'Too many questions — wait a minute and try again' })

    const snapshot = await getPlatformSnapshot(token)
    const contents = [
      ...(Array.isArray(history) ? history : []).slice(-MAX_HISTORY).map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: String(m.text || '').slice(0, 2000) }],
      })),
      { role: 'user', parts: [{ text: question }] },
    ]

    const reply = await askGemini(buildSystemPrompt({ user, snapshot }), contents)
    return res.status(200).json(reply)
  } catch (err) {
    console.error('[assistant]', err.message)
    return res.status(502).json({ error: 'The assistant is unavailable right now. Please try again.' })
  }
}
