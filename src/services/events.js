import { supabase } from '@/lib/supabase'

export async function listEvents() {
  const { data, error } = await supabase.from('events').select('*').order('starts_at')
  if (error) throw error
  return data
}

export async function saveEvent({ id, ...fields }) {
  const query = id ? supabase.from('events').update(fields).eq('id', id) : supabase.from('events').insert(fields)
  const { error } = await query
  if (error) throw error
}

export async function setEventStatus(id, status) {
  const { error } = await supabase.from('events').update({ status }).eq('id', id)
  if (error) throw error
}

export async function deleteEvent(id) {
  const { error } = await supabase.from('events').delete().eq('id', id)
  if (error) throw error
}
