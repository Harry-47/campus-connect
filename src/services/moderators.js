import { supabase } from '@/lib/supabase'

const USER = 'user:profiles!club_moderators_user_id_fkey(id, full_name, username, role, admin_title)'

// Club ids this user moderates
export async function listMyModeration(userId) {
  const { data, error } = await supabase.from('club_moderators').select('club_id').eq('user_id', userId)
  if (error) throw error
  return data.map((r) => r.club_id)
}

export async function listClubModerators(clubId) {
  const { data, error } = await supabase.from('club_moderators').select(`assigned_at, ${USER}`).eq('club_id', clubId)
  if (error) throw error
  return data
}

export async function listAllModerators() {
  const { data, error } = await supabase
    .from('club_moderators')
    .select(`club_id, assigned_at, ${USER}, club:clubs(id, name, icon, slug)`)
    .order('assigned_at', { ascending: false })
  if (error) throw error
  return data
}

export async function assignModerator({ clubId, userId, assignedBy }) {
  // A moderator should also be a member. Membership insert is "self only" by RLS,
  // so admins just assign; the UI encourages the user to join.
  const { error } = await supabase.from('club_moderators').insert({ club_id: clubId, user_id: userId, assigned_by: assignedBy })
  if (error) throw error.code === '23505' ? new Error('This user already moderates that club') : error
}

export async function removeModerator({ clubId, userId }) {
  const { error } = await supabase.from('club_moderators').delete().match({ club_id: clubId, user_id: userId })
  if (error) throw error
}

export async function searchUsers(query) {
  const q = query.trim()
  if (q.length < 2) return []
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, username, role, admin_title')
    .or(`full_name.ilike.%${q}%,username.ilike.%${q}%`)
    .limit(8)
  if (error) throw error
  return data
}
