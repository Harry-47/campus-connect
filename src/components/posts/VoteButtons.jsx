import { ArrowBigDown, ArrowBigUp } from 'lucide-react'
import { useMyVotes, useVote } from '@/hooks/usePosts'
import { cn } from '@/lib/utils'

export function VoteButtons({ post, vertical = true }) {
  const { data: myVotes = {} } = useMyVotes()
  const vote = useVote()
  const current = myVotes[post.id] ?? 0

  const cast = (value) => (e) => {
    e.preventDefault()
    e.stopPropagation()
    vote.mutate({ postId: post.id, value, current })
  }

  return (
    <div className={cn('flex items-center gap-0.5', vertical ? 'flex-col' : 'flex-row rounded-full bg-white/5 px-1')}>
      <button
        onClick={cast(1)}
        disabled={vote.isPending}
        aria-label="Upvote"
        className={cn('rounded-lg p-1 transition hover:bg-brand-500/15', current === 1 ? 'text-brand-400' : 'text-ink-400 hover:text-brand-300')}
      >
        <ArrowBigUp className={cn('h-6 w-6', current === 1 && 'fill-current')} />
      </button>
      <span className={cn('min-w-6 text-center text-sm font-bold', current === 1 ? 'text-brand-300' : current === -1 ? 'text-danger-400' : 'text-ink-200')}>
        {post.score}
      </span>
      <button
        onClick={cast(-1)}
        disabled={vote.isPending}
        aria-label="Downvote"
        className={cn('rounded-lg p-1 transition hover:bg-danger-500/15', current === -1 ? 'text-danger-400' : 'text-ink-400 hover:text-danger-400')}
      >
        <ArrowBigDown className={cn('h-6 w-6', current === -1 && 'fill-current')} />
      </button>
    </div>
  )
}
