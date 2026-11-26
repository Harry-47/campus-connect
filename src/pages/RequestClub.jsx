import { Inbox } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { PageHeader } from '@/components/common/PageHeader'
import { QueryState, EmptyState } from '@/components/common/States'
import { Badge, Button, Card, Field, Input, Textarea } from '@/components/ui'
import { useForm } from '@/hooks/useForm'
import { useCreateRequest, useMyRequests } from '@/hooks/useRequests'
import { shortDate } from '@/lib/format'
import { toast } from 'sonner'

const EMPTY = { name: '', icon: '💡', description: '', reason: '' }
export const STATUS_VARIANT = { pending: 'warning', approved: 'success', rejected: 'danger' }

export default function RequestClub() {
  const { isAdmin } = useAuth()
  const { values, bind, reset } = useForm(EMPTY)
  const create = useCreateRequest()
  const myRequests = useMyRequests()

  function handleSubmit(e) {
    e.preventDefault()
    if (values.name.trim().length < 3) return toast.error('Club name must be at least 3 characters')
    if (values.description.trim().length < 10) return toast.error('Describe the club in at least 10 characters')
    create.mutate(values, { onSuccess: () => reset() })
  }

  // Admins don't need approval — they create clubs directly from the Clubs page.
  if (isAdmin) return <Navigate to="/clubs" replace />

  return (
    <>
      <PageHeader eyebrow="Clubs" title="Request a new club" description="Admins (HOD, Head CR, Head GR) review every request. If approved, you become its first moderator." />
      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <Card padding="lg">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-[5rem_1fr] gap-3">
              <Field label="Icon" htmlFor="icon">
                <Input maxLength={4} className="text-center text-xl" {...bind('icon')} />
              </Field>
              <Field label="Club name" htmlFor="name">
                <Input placeholder="e.g. Open Source Society" maxLength={60} {...bind('name')} />
              </Field>
            </div>
            <Field label="Description" htmlFor="description">
              <Textarea rows={3} placeholder="What will members discuss?" {...bind('description')} />
            </Field>
            <Field label="Why is it needed?" htmlFor="reason" hint="Helps admins decide faster">
              <Textarea rows={3} placeholder="Who is it for, what will it do…" {...bind('reason')} />
            </Field>
            <Button type="submit" variant="gold" loading={create.isPending}>Submit request</Button>
          </form>
        </Card>

        <div>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-ink-300">My requests</h2>
          <QueryState query={myRequests} empty={<EmptyState icon={Inbox} title="No requests yet" />}>
            {(rows) => (
              <div className="space-y-3">
                {rows.map((r) => (
                  <Card key={r.id} padding="sm">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-medium">{r.icon} {r.name}</p>
                      <Badge variant={STATUS_VARIANT[r.status]}>{r.status}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-ink-500">{shortDate(r.created_at)}</p>
                    {r.review_note && <p className="mt-2 text-xs text-ink-300">Admin note: {r.review_note}</p>}
                  </Card>
                ))}
              </div>
            )}
          </QueryState>
        </div>
      </div>
    </>
  )
}
