import { Megaphone, Pencil, Pin, Trash2 } from 'lucide-react'
import { Badge, Button, Card } from '@/components/ui'
import { UserLink } from '@/components/common/UserLink'
import { Attachment } from '@/components/common/Attachment'
import { fullDateTime } from '@/lib/format'

export function AnnouncementCard({ announcement: a, onEdit, onDelete, compact = false }) {
  return (
    <Card variant={a.is_pinned ? 'highlight' : 'glass'} padding={compact ? 'sm' : 'md'}>
      <div className="flex items-start gap-3">
        <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gold-500/15 text-gold-300 ring-1 ring-gold-400/25">
          <Megaphone className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {a.is_pinned && <Badge variant="gold"><Pin className="h-3 w-3" /> Pinned</Badge>}
            <span className="text-xs text-ink-400">{fullDateTime(a.published_at)}</span>
          </div>
          <h3 className="mt-1 font-semibold leading-snug">{a.title}</h3>
          {!compact && a.body && <p className="mt-1.5 whitespace-pre-line text-sm text-ink-300">{a.body}</p>}
          {!compact && <Attachment linkUrl={a.link_url} attachmentUrl={a.attachment_url} attachmentName={a.attachment_name} />}
          {!compact && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <UserLink user={a.author} />
              {(onEdit || onDelete) && (
                <div className="flex gap-1">
                  {onEdit && <Button variant="ghost" size="sm" onClick={() => onEdit(a)}><Pencil className="h-3.5 w-3.5" /> Edit</Button>}
                  {onDelete && <Button variant="ghost" size="sm" className="hover:text-danger-400" onClick={() => onDelete(a)}><Trash2 className="h-3.5 w-3.5" /> Delete</Button>}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}
