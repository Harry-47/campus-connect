import { supabase } from '@/lib/supabase'

const SELECT = '*, author:profiles(id, full_name, username, role, admin_title)'

export async function listAnnouncements() {
  const { data, error } = await supabase
    .from('announcements')
    .select(SELECT)
    .order('is_pinned', { ascending: false })
    .order('published_at', { ascending: false })
  if (error) throw error
  return data
}

export async function saveAnnouncement({ id, ...fields }) {
  const query = id ? supabase.from('announcements').update(fields).eq('id', id) : supabase.from('announcements').insert(fields)
  const { error } = await query
  if (error) throw error
}

export async function deleteAnnouncement(id) {
  const { error } = await supabase.from('announcements').delete().eq('id', id)
  if (error) throw error
}

export function subscribeToAnnouncements(onInsert) {
  const channel = supabase
    .channel('announcements')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'announcements' }, (p) => onInsert(p.new))
    .subscribe()
  return () => supabase.removeChannel(channel)
}
