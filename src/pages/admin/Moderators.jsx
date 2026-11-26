import { useState } from 'react'
import { ShieldCheck, UserMinus, UserPlus } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState, QueryState } from '@/components/common/States'
import { UserLink } from '@/components/common/UserLink'
import { Button, Card, Field, Input, Select } from '@/components/ui'
import { useClubs } from '@/hooks/useClubs'
import { useAllModerators, useAssignModerator, useRemoveModerator, useUserSearch } from '@/hooks/useModeration'
import { useDebounce } from '@/hooks/useProfiles'
import { cn } from '@/lib/utils'

function AssignForm() {
  const { data: clubs = [] } = useClubs()
  const [clubId, setClubId] = useState('')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const debounced = useDebounce(search)
  const { data: results = [], isFetching } = useUserSearch(debounced)
  const assign = useAssignModerator()

  function handleAssign() {
    assign.mutate(
      { clubId, userId: selected.id },
      { onSuccess: () => { setSelected(null); setSearch('') } },
    )
  }

  return (
    <Card padding="lg" className="space-y-4">
      <h2 className="flex items-center gap-2 font-semibold"><UserPlus className="h-4 w-4 text-gold-400" /> Assign a moderator</h2>
      <Field label="Club" htmlFor="club">
        <Select id="club" value={clubId} onChange={(e) => setClubId(e.target.value)}>
          <option value="">Select a club…</option>
          {clubs.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
        </Select>
      </Field>
      <Field label="Student" htmlFor="user" hint="Search by name or username (2+ letters)">
        <Input id="user" value={search} onChange={(e) => { setSearch(e.target.value); setSelected(null) }} placeholder="Search students…" />
      </Field>
      {search.trim().length >= 2 && !selected && (
        <div className="max-h-56 space-y-1 overflow-y-auto rounded-xl border border-white/10 bg-ink-950/40 p-1">
          {isFetching && <p className="p-2 text-xs text-ink-500">Searching…</p>}
          {!isFetching && !results.length && <p className="p-2 text-xs text-ink-500">No users found.</p>}
          {results.map((u) => (
            <button key={u.id} onClick={() => setSelected(u)} className={cn('flex w-full items-center rounded-lg px-2 py-2 text-left hover:bg-white/5')}>
              <span className="text-sm text-ink-100">{u.full_name || u.username}</span>
              <span className="ml-2 text-xs text-ink-500">@{u.username}</span>
            </button>
          ))}
        </div>
      )}
      {selected && (
        <p className="rounded-xl border border-brand-400/20 bg-brand-500/10 p-3 text-sm text-brand-200">
          Selected: <strong>{selected.full_name || selected.username}</strong> (@{selected.username})
        </p>
      )}
      <Button variant="gold" className="w-full" disabled={!clubId || !selected} loading={assign.isPending} onClick={handleAssign}>
        Assign moderator
      </Button>
    </Card>
  )
}

export default function Moderators() {
  const query = useAllModerators()
  const remove = useRemoveModerator()

  return (
    <>
      <PageHeader eyebrow="Admin" title="Club moderators" description="Moderators can pin and delete posts and comments — only inside the clubs they are assigned to." />
      <div className="grid gap-6 lg:grid-cols-[22rem_1fr]">
        <div><AssignForm /></div>
        <QueryState query={query} empty={<EmptyState icon={ShieldCheck} title="No moderators yet" description="Assign one using the form." />}>
          {(rows) => (
            <div className="space-y-2">
              {rows.map((m) => (
                <Card key={`${m.club_id}-${m.user.id}`} padding="sm" className="flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink-100">{m.club.icon} {m.club.name}</p>
                    <div className="mt-1"><UserLink user={m.user} isMod /></div>
                  </div>
                  <Button
                    variant="danger"
                    size="sm"
                    loading={remove.isPending && remove.variables?.userId === m.user.id && remove.variables?.clubId === m.club_id}
                    onClick={() => window.confirm(`Remove ${m.user.full_name || m.user.username} as moderator of ${m.club.name}?`) && remove.mutate({ clubId: m.club_id, userId: m.user.id })}
                  >
                    <UserMinus className="h-3.5 w-3.5" /> Remove
                  </Button>
                </Card>
              ))}
            </div>
          )}
        </QueryState>
      </div>
    </>
  )
}
