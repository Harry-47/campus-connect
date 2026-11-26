import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button, Field, Input, Modal, Textarea } from '@/components/ui'
import { useForm } from '@/hooks/useForm'
import { useCreateClub } from '@/hooks/useClubs'

// Admin-only: create a club directly (students go through a request instead).
export function ClubForm({ onClose }) {
  const { values, bind } = useForm({ name: '', icon: '💡', description: '' })
  const create = useCreateClub()
  const navigate = useNavigate()

  function handleSubmit(e) {
    e.preventDefault()
    if (values.name.trim().length < 3) return toast.error('Club name must be at least 3 characters')
    if (values.description.trim().length < 10) return toast.error('Describe the club in at least 10 characters')
    create.mutate(values, {
      onSuccess: (club) => {
        onClose()
        navigate(`/clubs/${club.slug}`)
      },
    })
  }

  return (
    <Modal open onClose={onClose} title="Create a club" description="As an admin, the club is created immediately. You can assign moderators afterwards.">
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
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="gold" loading={create.isPending}>Create club</Button>
        </div>
      </form>
    </Modal>
  )
}
