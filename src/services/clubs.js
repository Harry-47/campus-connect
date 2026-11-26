import { supabase } from '@/lib/supabase'

const AUTHOR = 'profiles(id, full_name, username, role, admin_title, avatar_url)'

export async function listClubs() {
  const { data, error } = await supabase.from('clubs').select('*').order('member_count', { ascending: false })
  if (error) throw error
  return data
}

export async function getClubBySlug(slug) {
  const { data, error } = await supabase.from('clubs').select('*').eq('slug', slug).single()
  if (error) throw error
  return data
}

// Club ids the user has joined
export async function listMyMemberships(userId) {
  const { data, error } = await supabase.from('club_members').select('club_id').eq('user_id', userId)
  if (error) throw error
  return data.map((r) => r.club_id)
}

export async function joinClub(clubId, userId) {
  const { error } = await supabase.from('club_members').insert({ club_id: clubId, user_id: userId })
  if (error) throw error
}

export async function leaveClub(clubId, userId) {
  const { error } = await supabase.from('club_members').delete().match({ club_id: clubId, user_id: userId })
  if (error) throw error
}

export async function listClubMembers(clubId) {
  const { data, error } = await supabase
    .from('club_members')
    .select(`joined_at, user:${AUTHOR}`)
    .eq('club_id', clubId)
    .order('joined_at')
  if (error) throw error
  return data
}
