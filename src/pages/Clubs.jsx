import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Users } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState, QueryState, ListSkeleton } from '@/components/common/States'
import { ClubCard } from '@/components/clubs/ClubCard'
import { ClubForm } from '@/components/clubs/ClubForm'
import { Button, buttonVariants, Input, Tabs } from '@/components/ui'
import { useAuth } from '@/context/AuthContext'
import { useClubs, useMyMemberships } from '@/hooks/useClubs'

export default function Clubs() {
  const { isAdmin } = useAuth()
  const [creating, setCreating] = useState(false)
  const clubsQuery = useClubs()
  const { ids: joinedIds } = useMyMemberships()
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('all')

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (clubsQuery.data ?? []).filter(
      (c) => (tab === 'all' || joinedIds.includes(c.id)) && (!q || c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q)),
    )
  }, [clubsQuery.data, search, tab, joinedIds])

  return (
    <>
      <PageHeader
        eyebrow="Community"
        title="Explore clubs"
        description="Join the clubs you care about to see their posts in your home feed."
        actions={
          isAdmin ? (
            <Button variant="gold" onClick={() => setCreating(true)}>
              <Plus className="h-4 w-4" /> Create a club
            </Button>
          ) : (
            <Link to="/requests/new" className={buttonVariants({ variant: 'gold' })}>
              <Plus className="h-4 w-4" /> Request a club
            </Link>
          )
        }
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search clubs…" className="pl-9" />
        </div>
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: 'all', label: 'All' },
            { value: 'joined', label: `Joined (${joinedIds.length})` },
          ]}
        />
      </div>

      <QueryState query={clubsQuery} skeleton={<ListSkeleton rows={3} className="h-40" />}>
        {() =>
          filtered.length ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((club) => <ClubCard key={club.id} club={club} />)}
            </div>
          ) : (
            <EmptyState
              icon={Users}
              title={tab === 'joined' ? "You haven't joined any clubs" : 'No clubs match your search'}
              description="Can't find what you're looking for? Ask the admins to create it."
            />
          )
        }
      </QueryState>
      {creating && <ClubForm onClose={() => setCreating(false)} />}
    </>
  )
}
