import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, MessageSquare, Pin, Radio } from 'lucide-react'
import { Badge, Card } from '@/components/ui'
import { ErrorState, ListSkeleton } from '@/components/common/States'
import { UserLink } from '@/components/common/UserLink'
import { Attachment } from '@/components/common/Attachment'
import { VoteButtons } from '@/components/posts/VoteButtons'
import { PostActions } from '@/components/posts/PostActions'
import { CommentForm } from '@/components/comments/CommentForm'
import { CommentThread } from '@/components/comments/CommentThread'
import { usePost } from '@/hooks/usePosts'
import { useComments } from '@/hooks/useComments'
import { useMyMemberships } from '@/hooks/useClubs'
import { useClubModerators, useMyModeration } from '@/hooks/useModeration'
import { fullDateTime } from '@/lib/format'

export default function PostDetail() {
  const { id } = useParams()
  const postQuery = usePost(id)
  const post = postQuery.data
  const { tree, total, isLoading: commentsLoading } = useComments(id)
  const { isMember } = useMyMemberships()
  const { canModerate } = useMyModeration()
  const modsQuery = useClubModerators(post?.club_id)

  if (postQuery.isLoading) return <ListSkeleton rows={2} className="h-48" />
  if (postQuery.isError) return <ErrorState error={postQuery.error} />

  const modIds = (modsQuery.data ?? []).map((m) => m.user.id)
  const canComment = isMember(post.club_id)

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Link to={`/clubs/${post.club.slug}`} className="inline-flex items-center gap-1.5 text-sm text-ink-400 hover:text-brand-300">
        <ArrowLeft className="h-4 w-4" /> {post.club.icon} {post.club.name}
      </Link>

      <Card variant={post.is_pinned ? 'highlight' : 'glass'} padding="none" className="flex gap-3 p-4 sm:p-6">
        <VoteButtons post={post} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-400">
            {post.is_pinned && <Badge variant="gold"><Pin className="h-3 w-3" /> Pinned</Badge>}
            <UserLink user={post.author} isMod={modIds.includes(post.author_id)} size="sm" />
            <span>· {fullDateTime(post.created_at)}</span>
          </div>
          <h1 className="mt-2 text-xl font-bold sm:text-2xl">{post.title}</h1>
          {post.body && <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-ink-200">{post.body}</p>}
          <Attachment linkUrl={post.link_url} attachmentUrl={post.attachment_url} attachmentName={post.attachment_name} />
          <div className="mt-4 border-t border-white/5 pt-3">
            <PostActions post={post} redirectOnDelete={`/clubs/${post.club.slug}`} />
          </div>
        </div>
      </Card>

      <Card padding="lg">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-semibold">
            <MessageSquare className="h-4 w-4 text-brand-400" /> {total} {total === 1 ? 'Comment' : 'Comments'}
          </h2>
          <span className="inline-flex items-center gap-1.5 text-xs text-success-400">
            <Radio className="h-3.5 w-3.5 animate-pulse" /> Live
          </span>
        </div>

        {canComment ? (
          <CommentForm postId={post.id} />
        ) : (
          <p className="rounded-xl border border-white/5 bg-white/[0.03] p-3 text-sm text-ink-400">
            <Link to={`/clubs/${post.club.slug}`} className="text-brand-300 hover:underline">Join {post.club.name}</Link> to join the discussion.
          </p>
        )}

        <div className="mt-4">
          {commentsLoading ? (
            <ListSkeleton rows={2} className="h-16" />
          ) : tree.length ? (
            <CommentThread tree={tree} postId={post.id} canModerate={canModerate(post.club_id)} canComment={canComment} modIds={modIds} />
          ) : (
            <p className="py-6 text-center text-sm text-ink-500">No comments yet — start the conversation.</p>
          )}
        </div>
      </Card>
    </div>
  )
}
