import { useMemo, useState } from 'react'
import { isSameDay } from 'date-fns'
import { CalendarDays, Plus } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState, ErrorState, ListSkeleton } from '@/components/common/States'
import { CalendarGrid } from '@/components/events/CalendarGrid'
import { EventCard } from '@/components/events/EventCard'
import { EventForm } from '@/components/events/EventForm'
import { Button, Tabs } from '@/components/ui'
import { useDeleteEvent, useEvents, useSetEventStatus } from '@/hooks/useEvents'
import { shortDate } from '@/lib/format'

export default function Events() {
  const { isAdmin } = useAuth()
  const { data: all = [], upcoming, past, isLoading, isError, error, refetch } = useEvents()
  const setStatus = useSetEventStatus()
  const del = useDeleteEvent()
  const [tab, setTab] = useState('upcoming')
  const [selectedDay, setSelectedDay] = useState(null)
  const [editing, setEditing] = useState(null)

  const list = useMemo(() => {
    if (selectedDay) return all.filter((e) => isSameDay(new Date(e.starts_at), selectedDay))
    return tab === 'upcoming' ? upcoming : past
  }, [selectedDay, tab, all, upcoming, past])

  const pastIds = new Set(past.map((e) => e.id))
  const adminProps = isAdmin
    ? {
        onEdit: setEditing,
        onToggleCancel: (e) => setStatus.mutate({ id: e.id, status: e.status === 'cancelled' ? 'scheduled' : 'cancelled' }),
        onDelete: (e) => window.confirm(`Delete "${e.title}" permanently?`) && del.mutate(e.id),
      }
    : {}

  return (
    <>
      <PageHeader
        eyebrow="Calendar"
        title="Department events"
        description="Workshops, talks, defenses and everything happening in CS."
        actions={isAdmin && <Button onClick={() => setEditing({})}><Plus className="h-4 w-4" /> New event</Button>}
      />
      {isError ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : (
        <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
          <div className="lg:sticky lg:top-8 lg:self-start">
            {isLoading ? <ListSkeleton rows={1} className="h-80" /> : <CalendarGrid events={all} selectedDay={selectedDay} onSelectDay={setSelectedDay} />}
          </div>
          <div className="space-y-4">
            {selectedDay ? (
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">Events on {shortDate(selectedDay)}</h2>
                <Button variant="ghost" size="sm" onClick={() => setSelectedDay(null)}>Show all</Button>
              </div>
            ) : (
              <Tabs
                value={tab}
                onChange={setTab}
                tabs={[
                  { value: 'upcoming', label: `Upcoming (${upcoming.length})` },
                  { value: 'past', label: `Past (${past.length})` },
                ]}
              />
            )}
            {isLoading ? (
              <ListSkeleton rows={3} />
            ) : list.length ? (
              list.map((e) => <EventCard key={e.id} event={e} isPast={pastIds.has(e.id)} {...adminProps} />)
            ) : (
              <EmptyState icon={CalendarDays} title="No events here" description={selectedDay ? 'Nothing scheduled on this day.' : 'Check back soon.'} />
            )}
          </div>
        </div>
      )}
      {editing && <EventForm initial={editing.id ? editing : null} onClose={() => setEditing(null)} />}
    </>
  )
}
