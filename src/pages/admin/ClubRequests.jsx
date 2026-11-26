import { useState } from 'react'
import { Check, Inbox, X } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState, QueryState } from '@/components/common/States'
import { UserLink } from '@/components/common/UserLink'
import { Badge, Button, Card, Input, Tabs } from '@/components/ui'
import { useAllRequests, useApproveRequest, useRejectRequest } from '@/hooks/useRequests'
import { timeAgo } from '@/lib/format'
import { STATUS_VARIANT } from '@/pages/RequestClub'

function RequestCard({ request: r }) {
  const [note, setNote] = useState('')
  const approve = useApproveRequest()
  const reject = useRejectRequest()
  const busy = approve.isPending || reject.isPending

  return (
    <Card padding="md">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold">{r.icon} {r.name}</h3>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-400">
            <UserLink user={r.requester} /> <span>· {timeAgo(r.created_at)}</span>
          </div>
        </div>
        <Badge variant={STATUS_VARIANT[r.status]}>{r.status}</Badge>
      </div>
      <p className="mt-3 text-sm text-ink-200">{r.description}</p>
      {r.reason && <p className="mt-2 text-sm text-ink-400"><span className="font-medium text-ink-300">Why: </span>{r.reason}</p>}
      {r.review_note && <p className="mt-2 text-xs text-ink-400">Note: {r.review_note}</p>}

      {r.status === 'pending' && (
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Optional note to the student" className="flex-1" />
          <div className="flex gap-2">
            <Button variant="danger" disabled={busy} loading={reject.isPending} onClick={() => reject.mutate({ id: r.id, note })}>
              <X className="h-4 w-4" /> Reject
            </Button>
            <Button variant="gold" disabled={busy} loading={approve.isPending} onClick={() => approve.mutate({ id: r.id, note })}>
              <Check className="h-4 w-4" /> Approve
            </Button>
          </div>
        </div>
      )}
    </Card>
  )
}

export default function ClubRequests() {
  const query = useAllRequests()
  const [tab, setTab] = useState('pending')
  const rows = (query.data ?? []).filter((r) => tab === 'all' || r.status === tab)
  const pendingCount = (query.data ?? []).filter((r) => r.status === 'pending').length

  return (
    <>
      <PageHeader eyebrow="Admin" title="Club requests" description="Approving creates the club and makes the requester its first member and moderator." />
      <Tabs
        className="mb-5"
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'pending', label: `Pending (${pendingCount})` },
          { value: 'approved', label: 'Approved' },
          { value: 'rejected', label: 'Rejected' },
          { value: 'all', label: 'All' },
        ]}
      />
      <QueryState query={query}>
        {() =>
          rows.length ? (
            <div className="space-y-3">{rows.map((r) => <RequestCard key={r.id} request={r} />)}</div>
          ) : (
            <EmptyState icon={Inbox} title="Nothing here" description="No requests in this list." />
          )
        }
      </QueryState>
    </>
  )
}
