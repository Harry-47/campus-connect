import { Bookmark, MessageSquare, Pin, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { useMyModeration } from '@/hooks/useModeration'
import { useBookmarks, useDeletePost, useToggleBookmark, useTogglePin } from '@/hooks/usePosts'
import { cn } from '@/lib/utils'

const actionClass = 'inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-ink-400 transition hover:bg-white/5 hover:text-ink-100'

// Comment count, save, and — only when allowed — pin / delete.
export function PostActions({ post, redirectOnDelete }) {
  const { user } = useAuth()
  const { canModerate } = useMyModeration()
  const { data: bookmarks = [] } = useBookmarks()
  const toggleBookmark = useToggleBookmark()
  const togglePin = useTogglePin()
  const navigate = useNavigate()
  const deletePost = useDeletePost({ onSuccess: () => redirectOnDelete && navigate(redirectOnDelete) })

  const isMod = canModerate(post.club_id)
  const isAuthor = post.author_id === user?.id
  const isBookmarked = bookmarks.some((b) => b.id === post.id)

  const stop = (fn) => (e) => {
    e.preventDefault()
    e.stopPropagation()
    fn()
  }

  return (
    <div className="flex flex-wrap items-center gap-1">
      <span className={actionClass}>
        <MessageSquare className="h-4 w-4" /> {post.comment_count} {post.comment_count === 1 ? 'comment' : 'comments'}
      </span>
      <button className={cn(actionClass, isBookmarked && 'text-gold-400')} onClick={stop(() => toggleBookmark.mutate({ postId: post.id, isBookmarked }))}>
        <Bookmark className={cn('h-4 w-4', isBookmarked && 'fill-current')} /> {isBookmarked ? 'Saved' : 'Save'}
      </button>
      {isMod && (
        <button className={cn(actionClass, post.is_pinned && 'text-gold-400')} onClick={stop(() => togglePin.mutate(post.id))}>
          <Pin className="h-4 w-4" /> {post.is_pinned ? 'Unpin' : 'Pin'}
        </button>
      )}
      {(isAuthor || isMod) && (
        <button
          className={cn(actionClass, 'hover:text-danger-400')}
          onClick={stop(() => window.confirm('Delete this post permanently?') && deletePost.mutate(post.id))}
        >
          <Trash2 className="h-4 w-4" /> Delete
        </button>
      )}
    </div>
  )
}
