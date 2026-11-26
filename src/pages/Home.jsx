import { Link } from 'react-router-dom'
import { ArrowRight, Compass, Sparkles } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { EmptyState, QueryState } from '@/components/common/States'
import { PostCard } from '@/components/posts/PostCard'
import { AnnouncementCard } from '@/components/announcements/AnnouncementCard'
import { EventCard } from '@/components/events/EventCard'
import { buttonVariants, Card } from '@/components/ui'
import { useHomeFeed } from '@/hooks/usePosts'
import { useAnnouncements } from '@/hooks/useAnnouncements'
import { useEvents } from '@/hooks/useEvents'
import { useMyMemberships } from '@/hooks/useClubs'
import { firstName } from '@/lib/format'

function SectionTitle({ children, to }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-ink-300">{children}</h2>
      {to && <Link to={to} className="inline-flex items-center gap-1 text-xs text-brand-300 hover:underline">View all <ArrowRight className="h-3 w-3" /></Link>}
    </div>
  )
}

// Personal dashboard: feed from your clubs + latest announcements + upcoming events.
export default function Home() {
  const { profile, isAdmin } = useAuth()
  const feed = useHomeFeed()
  const { ids } = useMyMemberships()
  const { data: announcements = [] } = useAnnouncements()
  const { upcoming } = useEvents()
  const name = firstName(profile?.full_name || profile?.username || '')

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_20rem]">
      <div className="min-w-0 space-y-5">
        <Card variant="glass" padding="lg" className="relative overflow-hidden">
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-brand-500/20 blur-3xl" />
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-metal">Welcome back</p>
          <h1 className="mt-1 text-2xl font-bold md:text-3xl">{profile ? `Hi ${name} 👋` : <span className="inline-block h-8 w-40 animate-pulse rounded-lg bg-white/10" />}</h1>
          <p className="mt-1 text-sm text-ink-400">
            {ids.length ? `Latest from your ${ids.length} club${ids.length > 1 ? 's' : ''}.` : 'Join a few clubs to personalise your feed.'}
          </p>
        </Card>

        <div>
          <SectionTitle>{ids.length ? 'Your feed' : 'Trending across clubs'}</SectionTitle>
          <QueryState
            query={feed}
            empty={
              <EmptyState
                icon={Compass}
                title="Nothing here yet"
                description="Explore clubs and join the ones you like — their posts will show up here."
                action={<Link to="/clubs" className={buttonVariants()}>Explore clubs</Link>}
              />
            }
          >
            {(posts) => <div className="space-y-3">{posts.map((p) => <PostCard key={p.id} post={p} showClub />)}</div>}
          </QueryState>
        </div>
      </div>

      <aside className="space-y-6">
        <div>
          <SectionTitle to="/announcements">Announcements</SectionTitle>
          <div className="space-y-3">
            {announcements.slice(0, 3).map((a) => <AnnouncementCard key={a.id} announcement={a} compact />)}
            {!announcements.length && <p className="text-sm text-ink-500">No announcements yet.</p>}
          </div>
        </div>
        <div>
          <SectionTitle to="/events">Upcoming events</SectionTitle>
          <div className="space-y-3">
            {upcoming.slice(0, 3).map((e) => <EventCard key={e.id} event={e} compact />)}
            {!upcoming.length && <p className="text-sm text-ink-500">No upcoming events.</p>}
          </div>
        </div>
        <Card variant="highlight" padding="sm" className="flex items-center gap-3">
          <Sparkles className="h-5 w-5 shrink-0 text-gold-400" />
          <p className="text-sm text-ink-300">
            Missing a club?{' '}
            <Link to={isAdmin ? '/clubs' : '/requests/new'} className="font-medium text-gold-300 hover:underline">
              {isAdmin ? 'Create one' : 'Request one'}
            </Link>
          </p>
        </Card>
      </aside>
    </div>
  )
}
