import { useCallback, useEffect, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useAuth } from '@/context/AuthContext'
import { askAssistant } from '@/services/assistant'

const ANSWER_TTL_MS = 10 * 60_000
const MAX_SAVED = 30
const answerCache = new Map() // normalized question → { at, reply } (shared for this browser tab)

const normalize = (q) => q.toLowerCase().replace(/[^\w\s]/g, '').replace(/\s+/g, ' ').trim()
const storageKey = (userId) => `cc-assistant:${userId}`

function load(userId) {
  try {
    return JSON.parse(localStorage.getItem(storageKey(userId))) ?? []
  } catch {
    return []
  }
}

/**
 * Chat state for Campus Assistant.
 * - Conversation is saved per user in localStorage (survives reloads).
 * - Fresh questions (no prior context) are answered from a 10-minute cache when repeated.
 */
export function useAssistant() {
  const { user } = useAuth()
  const [messages, setMessages] = useState(() => (user ? load(user.id) : []))

  useEffect(() => {
    if (!user) return
    try {
      localStorage.setItem(storageKey(user.id), JSON.stringify(messages.slice(-MAX_SAVED)))
    } catch {
      /* storage full or blocked — chat still works in memory */
    }
  }, [messages, user])

  const mutation = useMutation({
    mutationFn: async ({ message, history }) => {
      const key = normalize(message)
      const cached = answerCache.get(key)
      if (!history.length && cached && Date.now() - cached.at < ANSWER_TTL_MS) return cached.reply
      const reply = await askAssistant({ message, history })
      if (!history.length) answerCache.set(key, { at: Date.now(), reply })
      return reply
    },
    onSuccess: (reply) =>
      setMessages((m) => [...m, { role: 'assistant', text: reply.answer, suggestions: reply.suggestions, at: Date.now() }]),
    onError: (err) => setMessages((m) => [...m, { role: 'assistant', text: err.message, error: true, at: Date.now() }]),
  })

  const ask = useCallback(
    (text) => {
      const message = text.trim()
      if (!message || mutation.isPending) return
      const history = messages.filter((m) => !m.error)
      setMessages((m) => [...m, { role: 'user', text: message, at: Date.now() }])
      mutation.mutate({ message, history })
    },
    [messages, mutation],
  )

  const clear = useCallback(() => setMessages([]), [])

  return { messages, ask, clear, isThinking: mutation.isPending }
}
