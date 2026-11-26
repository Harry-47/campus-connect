import { useEffect, useMemo } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from '@/context/AuthContext'
import { queryKeys } from '@/lib/queryKeys'
import * as comments from '@/services/comments'
import { useAppMutation } from './useAppMutation'

// Loads comments as a tree and keeps them live via Supabase Realtime.
export function useComments(postId) {
  const queryClient = useQueryClient()
  const query = useQuery({ queryKey: queryKeys.comments(postId), queryFn: () => comments.listComments(postId), enabled: !!postId })

  useEffect(() => {
    if (!postId) return
    return comments.subscribeToComments(postId, () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.comments(postId) })
      queryClient.invalidateQueries({ queryKey: queryKeys.post(postId) })
    })
  }, [postId, queryClient])

  const tree = useMemo(() => comments.buildCommentTree(query.data ?? []), [query.data])
  return { ...query, tree, total: query.data?.length ?? 0 }
}

export function useCreateComment(postId) {
  const { user } = useAuth()
  return useAppMutation((vars) => comments.createComment({ ...vars, postId, authorId: user.id }), {
    invalidate: [queryKeys.comments(postId), queryKeys.post(postId), queryKeys.posts],
  })
}

export const useDeleteComment = (postId) =>
  useAppMutation(comments.deleteComment, {
    invalidate: [queryKeys.comments(postId), queryKeys.post(postId)],
    success: 'Comment deleted',
  })
