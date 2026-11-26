import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

export function Logo({ to = '/', className, compact = false }) {
  return (
    <Link to={to} className={cn('flex items-center gap-2.5', className)}>
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 font-display text-sm font-extrabold text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3)] ring-1 ring-gold-400/40">
        CC
      </span>
      {!compact && (
        <span className="leading-tight">
          <span className="block font-display text-[15px] font-bold text-ink-50">Campus Connect</span>
          <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-metal">UOS · CS Dept</span>
        </span>
      )}
    </Link>
  )
}
