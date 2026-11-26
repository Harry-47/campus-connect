import { supabase } from '@/lib/supabase'

// Shape returned for every post card
const POST_SELECT = `*,
  author:profiles!posts_author_id_fkey(id, full_name, username, role, admin_title, avatar_url),
  club:clubs(id, name, slug, icon)`

const sortQuery = (query, sort) =>
  sort === 'top'
    ? query.order('is_pinned', { ascending: false }).order('score', { ascending: false }).order('created_at', { ascending: false })
    : query.order('is_pinned', { ascending: false }).order('created_at', { ascending: false })

export async function listClubPosts(clubId, sort = 'new') {
  const { data, error } = await sortQuery(supabase.from('posts').select(POST_SELECT).eq('club_id', clubId), sort)
  if (error) throw error
  return data
}

// Home feed: newest posts from clubs the user joined (falls back to all clubs).
export async function listHomeFeed(clubIds) {
  let query = supabase.from('posts').select(POST_SELECT).order('created_at', { ascending: false }).limit(30)
  if (clubIds?.length) query = query.in('club_id', clubIds)
  const { data, error } = await query
  if (error) throw error
  return data
}

export async function listUserPosts(userId) {
  const { data, error } = await supabase.from('posts').select(POST_SELECT).eq('author_id', userId).order('created_at', { ascending: false })
  if (error) throw error
  return data
}

export async function getPost(id) {
  const { data, error } = await supabase.from('posts').select(POST_SELECT).eq('id', id).single()
  if (error) throw error
  return data
}

export async function createPost(post) {
  const { data, error } = await supabase.from('posts').insert(post).select(POST_SELECT).single()
  if (error) throw error
  return data
}

export async function deletePost(id) {
  const { error, count } = await supabase.from('posts').delete({ count: 'exact' }).eq('id', id)
  if (error) throw error
  if (count === 0) throw new Error('You are not allowed to delete this post')
}

export async function togglePin(id) {
  const { data, error } = await supabase.rpc('toggle_pin', { pid: id })
  if (error) throw error
  return data
}

// ---- votes ----
export async function listMyVotes(userId) {
  const { data, error } = await supabase.from('votes').select('post_id, value').eq('user_id', userId)
  if (error) throw error
  return Object.fromEntries(data.map((v) => [v.post_id, v.value]))
}

// Clicking the same arrow again removes the vote.
export async function castVote({ postId, userId, value, current }) {
  const query =
    current === value
      ? supabase.from('votes').delete().match({ post_id: postId, user_id: userId })
      : supabase.from('votes').upsert({ post_id: postId, user_id: userId, value })
  const { error } = await query
  if (error) throw error
}

// ---- bookmarks ----
export async function listBookmarks(userId) {
  const { data, error } = await supabase
    .from('bookmarks')
    .select(`created_at, post:posts(${POST_SELECT})`)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data.map((b) => b.post).filter(Boolean)
}

export async function toggleBookmark({ postId, userId, isBookmarked }) {
  const query = isBookmarked
    ? supabase.from('bookmarks').delete().match({ post_id: postId, user_id: userId })
    : supabase.from('bookmarks').insert({ post_id: postId, user_id: userId })
  const { error } = await query
  if (error) throw error
}
