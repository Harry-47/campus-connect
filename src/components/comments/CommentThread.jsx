import { useState } from 'react'
import { Reply, Trash2 } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useDeleteComment } from '@/hooks/useComments'
import { UserLink } from '@/components/common/UserLink'
import { timeAgo } from '@/lib/format'
import { CommentForm } from './CommentForm'

const MAX_DEPTH = 4

function CommentItem({ comment, postId, canModerate, canComment, modIds, depth }) {
  const { user } = useAuth()
  const [replying, setReplying] = useState(false)
  const del = useDeleteComment(postId)
  const canDelete = comment.author_id === user?.id || canModerate

  return (
    <div className={depth > 0 ? 'border-l border-white/10 pl-4' : ''}>
      <div className="py-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-400">
          <UserLink user={comment.author} isMod={modIds.includes(comment.author_id)} />
          <span>· {timeAgo(comment.created_at)}</span>
        </div>
        <p className="mt-1.5 whitespace-pre-line text-sm text-ink-200">{comment.body}</p>
        <div className="mt-1.5 flex gap-1">
          {canComment && depth < MAX_DEPTH && (
            <button onClick={() => setReplying((r) => !r)} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-ink-400 hover:bg-white/5 hover:text-brand-300">
              <Reply className="h-3.5 w-3.5" /> Reply
            </button>
          )}
          {canDelete && (
            <button
              onClick={() => window.confirm('Delete this comment and its replies?') && del.mutate(comment.id)}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs text-ink-400 hover:bg-white/5 hover:text-danger-400"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          )}
        </div>
        {replying && (
          <div className="mt-2">
            <CommentForm postId={postId} parentId={comment.id} autoFocus placeholder={`Reply to ${comment.author?.full_name || 'comment'}…`} onDone={() => setReplying(false)} />
          </div>
        )}
      </div>
      {comment.replies.map((r) => (
        <CommentItem key={r.id} comment={r} postId={postId} canModerate={canModerate} canComment={canComment} modIds={modIds} depth={depth + 1} />
      ))}
    </div>
  )
}

// Recursive tree: each comment renders its replies indented underneath.
export function CommentThread({ tree, postId, canModerate, canComment, modIds = [] }) {
  return (
    <div className="divide-y divide-white/5">
      {tree.map((c) => (
        <CommentItem key={c.id} comment={c} postId={postId} canModerate={canModerate} canComment={canComment} modIds={modIds} depth={0} />
      ))}
    </div>
  )
}
