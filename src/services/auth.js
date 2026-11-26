import { supabase } from '@/lib/supabase'

export async function signIn({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
  if (error) throw error
  return data
}

// Extra fields go into user metadata; the DB trigger copies them into `profiles`.
export async function signUp({ email, password, fullName, username, semester }) {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: { data: { full_name: fullName.trim(), username: username.trim().toLowerCase(), semester } },
  })
  if (error) throw error
  return data
}

export async function signOut() {
  // 'local' = sign out this device only (default 'global' would end the user's sessions everywhere)
  const { error } = await supabase.auth.signOut({ scope: 'local' })
  if (error) throw error
}

export async function fetchProfile(userId) {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single()
  if (error) throw error
  return data
}

export async function isUsernameTaken(username) {
  const { count } = await supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('username', username)
  return count > 0
}
