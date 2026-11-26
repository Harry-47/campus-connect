import { useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, isToday, startOfMonth, startOfWeek } from 'date-fns'
import { Button, Card } from '@/components/ui'
import { cn } from '@/lib/utils'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

// Month view. Days with events get dots; clicking a day calls onSelectDay(date).
export function CalendarGrid({ events, selectedDay, onSelectDay }) {
  const [month, setMonth] = useState(() => startOfMonth(new Date()))

  const days = useMemo(
    () => eachDayOfInterval({ start: startOfWeek(startOfMonth(month), { weekStartsOn: 1 }), end: endOfWeek(endOfMonth(month), { weekStartsOn: 1 }) }),
    [month],
  )
  const eventsOn = (day) => events.filter((e) => isSameDay(new Date(e.starts_at), day))

  return (
    <Card padding="md">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold">{format(month, 'MMMM yyyy')}</h2>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" onClick={() => setMonth((m) => addMonths(m, -1))} aria-label="Previous month"><ChevronLeft className="h-4 w-4" /></Button>
          <Button variant="secondary" size="sm" onClick={() => { setMonth(startOfMonth(new Date())); onSelectDay(null) }}>Today</Button>
          <Button variant="ghost" size="icon" onClick={() => setMonth((m) => addMonths(m, 1))} aria-label="Next month"><ChevronRight className="h-4 w-4" /></Button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-wide text-ink-500">
        {WEEKDAYS.map((d) => <div key={d} className="py-1">{d}</div>)}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {days.map((day) => {
          const list = eventsOn(day)
          const selected = selectedDay && isSameDay(day, selectedDay)
          return (
            <button
              key={day.toISOString()}
              onClick={() => onSelectDay(selected ? null : day)}
              className={cn(
                'flex aspect-square flex-col items-center justify-center gap-1 rounded-xl text-sm transition',
                isSameMonth(day, month) ? 'text-ink-100' : 'text-ink-600',
                list.length && 'bg-white/[0.04]',
                isToday(day) && 'ring-1 ring-gold-400/60',
                selected ? 'bg-brand-600 text-white' : 'hover:bg-white/10',
              )}
            >
              <span className="font-medium">{format(day, 'd')}</span>
              {list.length > 0 && (
                <span className="flex gap-0.5">
                  {list.slice(0, 3).map((e) => (
                    <span key={e.id} className={cn('h-1.5 w-1.5 rounded-full', e.status === 'cancelled' ? 'bg-danger-400' : selected ? 'bg-white' : 'bg-brand-400')} />
                  ))}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </Card>
  )
}
