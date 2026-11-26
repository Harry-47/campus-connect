import { supabase } from '@/lib/supabase'

// Calls our own server endpoint (api/assistant.js). The user's Supabase token proves who is asking;
// the Gemini key stays on the server.
export async function askAssistant({ message, history }) {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  if (!token) throw new Error('Please sign in again')

  const res = await fetch('/api/assistant', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ message, history: history.map(({ role, text }) => ({ role, text })) }),
  })
  const body = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(body.error || 'The assistant is unavailable right now')
  return body // { answer, suggestions }
}
