import { useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { Button, Field, Input, Modal, Textarea } from '@/components/ui'
import { FileInput } from '@/components/common/FileInput'
import { useForm } from '@/hooks/useForm'
import { useCreatePost } from '@/hooks/usePosts'
import { uploadAttachment } from '@/services/storage'
import { toast } from 'sonner'
import { errorMessage } from '@/lib/utils'

const EMPTY = { title: '', body: '', link_url: '' }

// Modal form for a new text / link / file post in one club.
export function PostComposer({ club, open, onClose }) {
  const { user } = useAuth()
  const { values, bind, reset } = useForm(EMPTY)
  const [file, setFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const createPost = useCreatePost()

  async function handleSubmit(e) {
    e.preventDefault()
    if (values.title.trim().length < 3) return toast.error('Title must be at least 3 characters')
    if (values.link_url && !/^https?:\/\//i.test(values.link_url)) return toast.error('Links must start with http:// or https://')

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

    createPost.mutate(
      {
        club_id: club.id,
        author_id: user.id,
        title: values.title.trim(),
        body: values.body.trim(),
        link_url: values.link_url.trim() || null,
        ...attachment,
      },
      {
        onSuccess: () => {
          reset()
          setFile(null)
          onClose()
        },
      },
    )
  }

  return (
    <Modal open={open} onClose={onClose} title={`Post in ${club.name}`} description="Share a question, resource or update with the club.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Field label="Title" htmlFor="title">
          <Input placeholder="What's this about?" maxLength={200} {...bind('title')} />
        </Field>
        <Field label="Details" htmlFor="body" hint="Optional">
          <Textarea rows={5} placeholder="Write something…" {...bind('body')} />
        </Field>
        <Field label="Link" htmlFor="link_url" hint="Optional — a resource, repo or article">
          <Input type="url" placeholder="https://" {...bind('link_url')} />
        </Field>
        <FileInput value={file} onChange={setFile} />
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={uploading || createPost.isPending}>Publish</Button>
        </div>
      </form>
    </Modal>
  )
}
