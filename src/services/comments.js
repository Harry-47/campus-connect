import { supabase } from '@/lib/supabase'

const COMMENT_SELECT = '*, author:profiles(id, full_name, username, role, admin_title, avatar_url)'

// Flat rows → nested tree using parent_id (replies inside replies).
export function buildCommentTree(rows) {
  const byId = new Map(rows.map((c) => [c.id, { ...c, replies: [] }]))
  const roots = []
  byId.forEach((c) => (c.parent_id && byId.has(c.parent_id) ? byId.get(c.parent_id).replies.push(c) : roots.push(c)))
  return roots
}

export async function listComments(postId) {
  const { data, error } = await supabase.from('comments').select(COMMENT_SELECT).eq('post_id', postId).order('created_at')
  if (error) throw error
  return data
}

export async function createComment({ postId, authorId, body, parentId = null }) {
  const { data, error } = await supabase
    .from('comments')
    .insert({ post_id: postId, author_id: authorId, body: body.trim(), parent_id: parentId })
    .select(COMMENT_SELECT)
    .single()
  if (error) throw error
  return data
}

export async function deleteComment(id) {
  const { error, count } = await supabase.from('comments').delete({ count: 'exact' }).eq('id', id)
  if (error) throw error
  if (count === 0) throw new Error('You are not allowed to delete this comment')
}

// Realtime: call onChange whenever a comment on this post is added or removed.
export function subscribeToComments(postId, onChange) {
  const channel = supabase
    .channel(`comments:${postId}`)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'comments', filter: `post_id=eq.${postId}` }, onChange)
    .subscribe()
  return () => supabase.removeChannel(channel)
}
