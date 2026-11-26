import { Link, useNavigate } from 'react-router-dom'
import { Pin } from 'lucide-react'
import { Badge, Card } from '@/components/ui'
import { UserLink } from '@/components/common/UserLink'
import { Attachment } from '@/components/common/Attachment'
import { timeAgo } from '@/lib/format'
import { VoteButtons } from './VoteButtons'
import { PostActions } from './PostActions'

// Used in club feeds, home feed, profile and saved posts.
// The whole card is clickable; inner links/buttons stop the click themselves.
export function PostCard({ post, showClub = false }) {
  const navigate = useNavigate()
  const open = () => navigate(`/posts/${post.id}`)

  return (
    <Card
      variant={post.is_pinned ? 'highlight' : 'interactive'}
      padding="none"
      className="flex cursor-pointer gap-2 p-3 sm:p-4"
      onClick={(e) => !e.target.closest('a,button') && open()}
    >
      <VoteButtons post={post} />
      <div className="min-w-0 flex-1 py-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink-400">
          {post.is_pinned && (
            <Badge variant="gold">
              <Pin className="h-3 w-3" /> Pinned
            </Badge>
          )}
          {showClub && post.club && (
            <Link to={`/clubs/${post.club.slug}`} className="font-semibold text-ink-200 hover:text-brand-300">
              {post.club.icon} {post.club.name}
            </Link>
          )}
          <UserLink user={post.author} />
          <span>· {timeAgo(post.created_at)}</span>
        </div>
        <h3 className="mt-1.5 text-base font-semibold leading-snug text-ink-50 sm:text-lg">{post.title}</h3>
        {post.body && <p className="mt-1 line-clamp-3 whitespace-pre-line text-sm text-ink-300">{post.body}</p>}
        <Attachment linkUrl={post.link_url} attachmentUrl={post.attachment_url} attachmentName={post.attachment_name} />
        <div className="mt-3">
          <PostActions post={post} />
        </div>
      </div>
    </Card>
  )
}
