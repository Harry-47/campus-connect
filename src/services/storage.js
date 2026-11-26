import { supabase } from '@/lib/supabase'

export const MAX_FILE_MB = 5
export const ACCEPTED_FILES = 'image/*,.pdf,.doc,.docx,.ppt,.pptx,.txt,.zip'

// Uploads to attachments/<userId>/<timestamp>-<name> and returns { url, name }.
export async function uploadAttachment(file, userId) {
  if (file.size > MAX_FILE_MB * 1024 * 1024) throw new Error(`File must be under ${MAX_FILE_MB} MB`)
  const safeName = file.name.replace(/[^\w.-]+/g, '_')
  const path = `${userId}/${Date.now()}-${safeName}`
  const { error } = await supabase.storage.from('attachments').upload(path, file)
  if (error) throw error
  const { data } = supabase.storage.from('attachments').getPublicUrl(path)
  return { url: data.publicUrl, name: file.name }
}

export const isImageUrl = (url = '') => /\.(png|jpe?g|gif|webp|svg)$/i.test(url)
