import { supabase } from '@/lib/supabase'

export async function getProfileByUsername(username) {
  const { data, error } = await supabase.from('profiles').select('*').eq('username', username).single()
  if (error) throw error
  return data
}

export async function updateProfile(id, fields) {
  const { error } = await supabase.from('profiles').update(fields).eq('id', id)
  if (error) throw error
}

// Numbers for the admin dashboard
export async function getStats() {
  const count = async (table, filter) => {
    let q = supabase.from(table).select('*', { count: 'exact', head: true })
    if (filter) q = filter(q)
    const { count: n } = await q
    return n ?? 0
  }
  const [users, clubs, posts, comments, pending] = await Promise.all([
    count('profiles'),
    count('clubs'),
    count('posts'),
    count('comments'),
    count('club_requests', (q) => q.eq('status', 'pending')),
  ])
  const { data: clubRows } = await supabase.from('clubs').select('name, icon, member_count').order('member_count', { ascending: false }).limit(8)
  return { users, clubs, posts, comments, pending, clubRows: clubRows ?? [] }
}
