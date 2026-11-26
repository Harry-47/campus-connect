import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { initials } from '@/lib/format'

const avatarVariants = cva('inline-flex shrink-0 items-center justify-center rounded-full font-semibold ring-1 ring-white/10', {
  variants: {
    size: { xs: 'h-6 w-6 text-[10px]', sm: 'h-8 w-8 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-16 w-16 text-xl' },
    tone: {
      // Monochrome graphite for everyone; admins get a gold ring + gold initials.
      default: 'bg-gradient-to-br from-ink-500 to-ink-900 text-ink-50 ring-white/25 shadow-[inset_0_1px_0_rgb(255_255_255/0.2)]',
      admin: 'bg-gradient-to-br from-ink-700 to-ink-950 text-gold-300 ring-2 ring-gold-400/70',
    },
  },
  defaultVariants: { size: 'sm', tone: 'default' },
})

export function Avatar({ name, src, size, isAdmin, className }) {
  const cls = cn(avatarVariants({ size, tone: isAdmin ? 'admin' : 'default' }), className)
  return src ? <img src={src} alt={name} className={cn(cls, 'object-cover')} /> : <span className={cls}>{initials(name)}</span>
}
