import { useState } from 'react'
import { toast } from 'sonner'
import { useAuth } from '@/context/AuthContext'
import { Button, Field, Input, Modal, Textarea } from '@/components/ui'
import { FileInput } from '@/components/common/FileInput'
import { useForm } from '@/hooks/useForm'
import { useSaveAnnouncement } from '@/hooks/useAnnouncements'
import { uploadAttachment } from '@/services/storage'
import { errorMessage } from '@/lib/utils'

// Create (no `initial`) or edit (with `initial`) an announcement. Admin only.
export function AnnouncementForm({ initial, onClose }) {
  const { user } = useAuth()
  const { values, bind, set } = useForm({
    title: initial?.title ?? '',
    body: initial?.body ?? '',
    link_url: initial?.link_url ?? '',
    is_pinned: initial?.is_pinned ?? false,
  })
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const save = useSaveAnnouncement()

  async function handleSubmit(e) {
    e.preventDefault()
    if (values.title.trim().length < 3) return toast.error('Title is required')
    let attachment = {}
    if (file) {
      setUploading(true)
      try {
        const { url, name } = await uploadAttachment(file, user.id)
        attachment = { attachment_url: url, attachment_name: name }
      } catch (err) {
        setUploading(false)
        return toast.error(errorMessage(err))
      }
      setUploading(false)
    }
    save.mutate(
      {
        ...(initial ? { id: initial.id } : { author_id: user.id }),
        title: values.title.trim(),
        body: values.body.trim(),
        link_url: values.link_url.trim() || null,
        is_pinned: values.is_pinned,
        ...attachment,
      },
      { onSuccess: onClose },
    )
  }

  return (
    <Modal open onClose={onClose} title={initial ? 'Edit announcement' : 'New announcement'} description="Visible to every student immediately.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Title" htmlFor="title">
          <Input placeholder="e.g. Final exam date sheet" {...bind('title')} />
        </Field>
        <Field label="Message" htmlFor="body">
          <Textarea rows={5} {...bind('body')} />
        </Field>
        <Field label="Link" htmlFor="link_url" hint="Optional">
          <Input type="url" placeholder="https://" {...bind('link_url')} />
        </Field>
        <FileInput value={file} onChange={setFile} />
        <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-300">
          <input type="checkbox" checked={values.is_pinned} onChange={(e) => set('is_pinned', e.target.checked)} className="h-4 w-4 accent-gold-500" />
          Pin to top of announcements and home page
        </label>
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="gold" loading={uploading || save.isPending}>{initial ? 'Save changes' : 'Publish'}</Button>
        </div>
      </form>
    </Modal>
  )
}
