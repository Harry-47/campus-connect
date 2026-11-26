import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/context/AuthContext'
import { queryKeys } from '@/lib/queryKeys'
import * as posts from '@/services/posts'
import { useAppMutation } from './useAppMutation'
import { useMyMemberships } from './useClubs'

export const useClubPosts = (clubId, sort) =>
  useQuery({ queryKey: queryKeys.clubPosts(clubId, sort), queryFn: () => posts.listClubPosts(clubId, sort), enabled: !!clubId })

export function useHomeFeed() {
  const { user } = useAuth()
  const { ids, isSuccess } = useMyMemberships()
  return useQuery({
    queryKey: [...queryKeys.homeFeed(user?.id), ids],
    queryFn: () => posts.listHomeFeed(ids),
    enabled: isSuccess,
  })
}

export const useUserPosts = (userId) =>
  useQuery({ queryKey: queryKeys.userPosts(userId), queryFn: () => posts.listUserPosts(userId), enabled: !!userId })

export const usePost = (id) => useQuery({ queryKey: queryKeys.post(id), queryFn: () => posts.getPost(id), enabled: !!id })

export const useCreatePost = () => useAppMutation(posts.createPost, { invalidate: [queryKeys.posts], success: 'Post published' })

export const useDeletePost = (options) =>
  useAppMutation(posts.deletePost, { invalidate: [queryKeys.posts, ['bookmarks']], success: 'Post deleted', ...options })

export const useTogglePin = () =>
  useAppMutation(posts.togglePin, {
    invalidate: [queryKeys.posts, ['post']],
    success: (pinned) => (pinned ? 'Post pinned' : 'Post unpinned'),
  })

// ---- votes ----
export function useMyVotes() {
  const { user } = useAuth()
  return useQuery({ queryKey: queryKeys.myVotes(user?.id), queryFn: () => posts.listMyVotes(user.id), enabled: !!user })
}

export function useVote() {
  const { user } = useAuth()
  return useAppMutation((vars) => posts.castVote({ ...vars, userId: user.id }), {
    invalidate: [queryKeys.myVotes(user?.id), queryKeys.posts, ['post']],
  })
}

// ---- bookmarks ----
export function useBookmarks() {
  const { user } = useAuth()
  return useQuery({ queryKey: queryKeys.bookmarks(user?.id), queryFn: () => posts.listBookmarks(user.id), enabled: !!user })
}

export function useToggleBookmark() {
  const { user } = useAuth()
  return useAppMutation((vars) => posts.toggleBookmark({ ...vars, userId: user.id }), {
    invalidate: [queryKeys.bookmarks(user?.id)],
    success: (_d, { isBookmarked }) => (isBookmarked ? 'Removed from saved' : 'Saved'),
  })
}
