import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import { Button, Field, Input, Modal, Textarea } from '@/components/ui'
import { useForm } from '@/hooks/useForm'
import { useSaveEvent } from '@/hooks/useEvents'
import { toLocalInput } from '@/lib/format'

export function EventForm({ initial, onClose }) {
  const { user } = useAuth()
  const { values, bind } = useForm({
    title: initial?.title ?? '',
    description: initial?.description ?? '',
    venue: initial?.venue ?? '',
    starts_at: toLocalInput(initial?.starts_at),
    ends_at: toLocalInput(initial?.ends_at),
  })
  const save = useSaveEvent()

  function handleSubmit(e) {
    e.preventDefault()
    if (!values.title.trim() || !values.venue.trim() || !values.starts_at) return toast.error('Title, venue and start time are required')
    if (values.ends_at && new Date(values.ends_at) <= new Date(values.starts_at)) return toast.error('End time must be after start time')
    save.mutate(
      {
        ...(initial ? { id: initial.id } : { created_by: user.id }),
        title: values.title.trim(),
        description: values.description.trim(),
        venue: values.venue.trim(),
        starts_at: new Date(values.starts_at).toISOString(),
        ends_at: values.ends_at ? new Date(values.ends_at).toISOString() : null,
      },
      { onSuccess: onClose },
    )
  }

  return (
    <Modal open onClose={onClose} title={initial ? 'Edit event' : 'New event'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Title" htmlFor="title"><Input placeholder="e.g. React Workshop" {...bind('title')} /></Field>
        <Field label="Description" htmlFor="description"><Textarea rows={3} {...bind('description')} /></Field>
        <Field label="Venue" htmlFor="venue"><Input placeholder="e.g. CS Lab 2" {...bind('venue')} /></Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Starts" htmlFor="starts_at"><Input type="datetime-local" {...bind('starts_at')} /></Field>
          <Field label="Ends" htmlFor="ends_at" hint="Optional"><Input type="datetime-local" {...bind('ends_at')} /></Field>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={save.isPending}>{initial ? 'Save changes' : 'Create event'}</Button>
        </div>
      </form>
    </Modal>
  )
}
