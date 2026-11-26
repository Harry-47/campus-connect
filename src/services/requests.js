import { supabase } from '@/lib/supabase'

const SELECT = '*, requester:profiles!club_requests_requested_by_fkey(id, full_name, username)'

export async function createClubRequest({ name, description, reason, icon, userId }) {
  const { error } = await supabase
    .from('club_requests')
    .insert({ name: name.trim(), description: description.trim(), reason: reason.trim(), icon: icon || '💬', requested_by: userId })
  if (error) throw error
}

export async function listMyRequests(userId) {
  const { data, error } = await supabase.from('club_requests').select('*').eq('requested_by', userId).order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function listAllRequests() {
  const { data, error } = await supabase.from('club_requests').select(SELECT).order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function approveRequest(id, note) {
  const { data, error } = await supabase.rpc('approve_club_request', { req_id: id, note: note || null })
  if (error) throw error
  return data
}

export async function rejectRequest(id, note) {
  const { error } = await supabase.rpc('reject_club_request', { req_id: id, note: note || null })
  if (error) throw error
}
