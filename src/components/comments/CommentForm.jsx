import { useState } from 'react'
import { Send } from 'lucide-react'
import { Button, Textarea } from '@/components/ui'
import { useCreateComment } from '@/hooks/useComments'

export function CommentForm({ postId, parentId = null, onDone, autoFocus = false, placeholder = 'Add a comment…' }) {
  const [body, setBody] = useState('')
  const create = useCreateComment(postId)

  function handleSubmit(e) {
    e.preventDefault()
    if (!body.trim()) return
    create.mutate(
      { body, parentId },
      {
        onSuccess: () => {
          setBody('')
          onDone?.()
        },
      },
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-2">
      <Textarea rows={parentId ? 2 : 3} value={body} onChange={(e) => setBody(e.target.value)} placeholder={placeholder} autoFocus={autoFocus} />
      <Button type="submit" size="icon" className="h-10 w-10 shrink-0" loading={create.isPending} disabled={!body.trim()} aria-label="Send">
        {!create.isPending && <Send className="h-4 w-4" />}
      </Button>
    </form>
  )
}
