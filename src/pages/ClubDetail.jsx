import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Clock, Flame, MessageSquarePlus, Shield, ShieldPlus, Users } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { Button, buttonVariants, Card, Tabs } from '@/components/ui'
import { EmptyState, QueryState, ErrorState, ListSkeleton } from '@/components/common/States'
import { UserLink } from '@/components/common/UserLink'
import { ClubIcon } from '@/components/clubs/ClubCard'
import { JoinButton } from '@/components/clubs/JoinButton'
import { PostCard } from '@/components/posts/PostCard'
import { PostComposer } from '@/components/posts/PostComposer'
import { useClub, useMyMemberships } from '@/hooks/useClubs'
import { useClubModerators, useMyModeration } from '@/hooks/useModeration'
import { useClubPosts } from '@/hooks/usePosts'

export default function ClubDetail() {
  const { slug } = useParams()
  const { isAdmin } = useAuth()
  const clubQuery = useClub(slug)
  const club = clubQuery.data
  const [sort, setSort] = useState('new')
  const [composerOpen, setComposerOpen] = useState(false)
  const postsQuery = useClubPosts(club?.id, sort)
  const modsQuery = useClubModerators(club?.id)
  const { isMember } = useMyMemberships()
  const { canModerate } = useMyModeration()

  if (clubQuery.isLoading) return <ListSkeleton rows={4} />
  if (clubQuery.isError) return <ErrorState error={clubQuery.error} />

  const joined = isMember(club.id)

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_17rem]">
      <div className="min-w-0 space-y-5">
        <Card padding="lg" className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <ClubIcon icon={club.icon} size="lg" />
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold">{club.name}</h1>
            <p className="mt-1 text-sm text-ink-300">{club.description}</p>
            <p className="mt-2 flex items-center gap-1 text-xs text-ink-400">
              <Users className="h-3.5 w-3.5" /> {club.member_count} {club.member_count === 1 ? 'member' : 'members'}
              {canModerate(club.id) && <span className="ml-2 inline-flex items-center gap-1 text-brand-300"><Shield className="h-3.5 w-3.5" /> You moderate this club</span>}
            </p>
          </div>
          <JoinButton club={club} size="md" />
        </Card>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Tabs
            value={sort}
            onChange={setSort}
            tabs={[
              { value: 'new', label: 'New', icon: Clock },
              { value: 'top', label: 'Top', icon: Flame },
            ]}
          />
          {joined ? (
            <Button onClick={() => setComposerOpen(true)}>
              <MessageSquarePlus className="h-4 w-4" /> New post
            </Button>
          ) : (
            <p className="max-w-xs text-right text-xs text-ink-400">
              {isAdmin
                ? 'As an admin you can moderate this club without joining. Join it to write posts and comments.'
                : 'Join the club to post and comment.'}
            </p>
          )}
        </div>

        <QueryState
          query={postsQuery}
          empty={
            <EmptyState
              icon={MessageSquarePlus}
              title="No posts yet"
              description={joined ? 'Start the first discussion in this club.' : 'Join this club and start the first discussion.'}
              action={joined && <Button onClick={() => setComposerOpen(true)}>Write the first post</Button>}
            />
          }
        >
          {(posts) => (
            <div className="space-y-3">
              {posts.map((p) => <PostCard key={p.id} post={p} />)}
            </div>
          )}
        </QueryState>
      </div>

      <aside className="space-y-4">
        <Card>
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-ink-300">
            <Shield className="h-4 w-4 text-brand-400" /> Moderators
          </h2>
          {modsQuery.data?.length ? (
            <ul className="space-y-2.5">
              {modsQuery.data.map((m) => (
                <li key={m.user.id}><UserLink user={m.user} isMod /></li>
              ))}
            </ul>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-ink-500">No moderators assigned yet.</p>
              {isAdmin && (
                <Link to="/admin/moderators" className={buttonVariants({ variant: 'gold', size: 'sm', className: 'w-full' })}>
                  <ShieldPlus className="h-4 w-4" /> Assign a moderator
                </Link>
              )}
            </div>
          )}
        </Card>
        <Card variant="highlight">
          <h2 className="text-sm font-semibold text-gold-300">Club rules</h2>
          <ul className="mt-2 list-disc space-y-1 pl-4 text-sm text-ink-300">
            <li>Be respectful to everyone.</li>
            <li>Stay on topic.</li>
            <li>No spam or self-promotion.</li>
          </ul>
        </Card>
      </aside>

      {composerOpen && <PostComposer club={club} open onClose={() => setComposerOpen(false)} />}
    </div>
  )
}
