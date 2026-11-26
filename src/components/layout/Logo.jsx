import { useId } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

// Original crest: university-style shield (blue + metallic gold) with an open book and a circuit node.
export function Crest({ className = 'h-10 w-10' }) {
  // Unique gradient ids per instance: a copy inside a hidden (display:none) sidebar would otherwise break the others.
  const uid = useId().replace(/:/g, '')
  const gold = `cc-gold-${uid}`
  const blue = `cc-blue-${uid}`
  return (
    <svg viewBox="0 0 64 72" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f6e7b0" />
          <stop offset="0.45" stopColor="#d4af37" />
          <stop offset="1" stopColor="#8f701d" />
        </linearGradient>
        <linearGradient id={blue} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2563eb" />
          <stop offset="1" stopColor="#172554" />
        </linearGradient>
      </defs>
      {/* shield */}
      <path d="M32 2 L60 10 V34 C60 52 47 64 32 70 C17 64 4 52 4 34 V10 Z" fill={`url(#${gold})`} />
      <path d="M32 7 L55 13.5 V34 C55 49 44.5 59 32 64.5 C19.5 59 9 49 9 34 V13.5 Z" fill={`url(#${blue})`} />
      {/* star / torch of knowledge */}
      <path d="M32 14 l2.2 4.6 5 .6 -3.7 3.4 1 4.9 -4.5-2.5 -4.5 2.5 1-4.9 -3.7-3.4 5-.6 Z" fill={`url(#${gold})`} />
      {/* open book */}
      <path d="M14 34 C20 31 27 31 31 34 V52 C27 49.5 20 49.5 14 52 Z" fill="#e6f1fb" />
      <path d="M50 34 C44 31 37 31 33 34 V52 C37 49.5 44 49.5 50 52 Z" fill="#c9ced8" />
      {/* circuit lines on the book = Computer Science */}
      <path d="M18 39 h7 l2 2 M18 44 h5 M37 39 h4 l2 2 h3 M38 44 h7" stroke="#1d4ed8" strokeWidth="1.6" strokeLinecap="round" fill="none" />
      <circle cx="27.5" cy="41.5" r="1.4" fill="#d4af37" />
      <circle cx="46.5" cy="41" r="1.4" fill="#d4af37" />
    </svg>
  )
}

export function Logo({ to = '/', className, compact = false }) {
  return (
    <Link to={to} className={cn('flex min-w-0 items-center gap-2.5 sm:gap-3', className)}>
      <Crest className="h-9 w-8 shrink-0 drop-shadow-[0_4px_12px_rgb(212_175_55/0.35)] sm:h-11 sm:w-10" />
      {!compact && (
        <span className="flex min-w-0 flex-col leading-none">
          <span className="whitespace-nowrap font-script text-[1.3rem] font-bold text-ink-50 sm:text-[1.6rem]">Campus Connect</span>
          <span className="mt-1.5 hidden whitespace-nowrap text-[9px] font-semibold uppercase tracking-[0.14em] text-gold-metal sm:block">
            University of Sargodha · CS
          </span>
        </span>
      )}
    </Link>
  )
}
