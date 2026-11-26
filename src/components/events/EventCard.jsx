import { CalendarPlus, Clock, MapPin, Pencil, Ban, RotateCcw, Trash2 } from 'lucide-react'
import { format } from 'date-fns'
import { Badge, Button, Card } from '@/components/ui'
import { timeOnly } from '@/lib/format'
import { downloadIcs } from '@/lib/ics'
import { cn } from '@/lib/utils'

// Date "tile" on the left, details on the right. Admin controls appear when handlers are passed.
export function EventCard({ event, isPast = false, onEdit, onToggleCancel, onDelete, compact = false }) {
  const cancelled = event.status === 'cancelled'
  const start = new Date(event.starts_at)

  return (
    <Card padding={compact ? 'sm' : 'md'} className={cn('flex gap-4', (cancelled || isPast) && 'opacity-70')}>
      <div className={cn('flex w-14 shrink-0 flex-col items-center justify-center rounded-xl py-2 ring-1', cancelled ? 'bg-danger-500/10 ring-danger-400/20' : 'bg-brand-500/10 ring-brand-400/25')}>
        <span className="text-[10px] font-bold uppercase tracking-wider text-gold-400">{format(start, 'MMM')}</span>
        <span className="font-display text-2xl font-bold leading-none text-ink-50">{format(start, 'd')}</span>
        <span className="text-[10px] text-ink-400">{format(start, 'EEE')}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className={cn('font-semibold leading-snug', cancelled && 'line-through decoration-danger-400/70')}>{event.title}</h3>
          {cancelled && <Badge variant="danger">Cancelled</Badge>}
          {isPast && !cancelled && <Badge>Past</Badge>}
        </div>
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-400">
          <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {timeOnly(event.starts_at)}{event.ends_at && ` – ${timeOnly(event.ends_at)}`}</span>
          <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {event.venue}</span>
        </div>
        {!compact && event.description && <p className="mt-2 text-sm text-ink-300">{event.description}</p>}
        {!compact && (
          <div className="mt-3 flex flex-wrap gap-1">
            {!cancelled && !isPast && (
              <Button variant="outline" size="sm" onClick={() => downloadIcs(event)}><CalendarPlus className="h-3.5 w-3.5" /> Add to calendar</Button>
            )}
            {onEdit && <Button variant="ghost" size="sm" onClick={() => onEdit(event)}><Pencil className="h-3.5 w-3.5" /> Edit</Button>}
            {onToggleCancel && (
              <Button variant="ghost" size="sm" onClick={() => onToggleCancel(event)}>
                {cancelled ? <><RotateCcw className="h-3.5 w-3.5" /> Restore</> : <><Ban className="h-3.5 w-3.5" /> Cancel event</>}
              </Button>
            )}
            {onDelete && <Button variant="ghost" size="sm" className="hover:text-danger-400" onClick={() => onDelete(event)}><Trash2 className="h-3.5 w-3.5" /> Delete</Button>}
          </div>
        )}
      </div>
    </Card>
  )
}
