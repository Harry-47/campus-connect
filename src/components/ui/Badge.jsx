import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'

export const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide',
  {
    variants: {
      variant: {
        default: 'border-white/10 bg-white/5 text-ink-300',
        brand: 'border-brand-400/30 bg-brand-500/15 text-brand-300',
        gold: 'border-gold-400/40 bg-gold-500/15 text-gold-300',
        success: 'border-success-400/30 bg-success-400/10 text-success-400',
        danger: 'border-danger-400/30 bg-danger-400/10 text-danger-400',
        warning: 'border-warning-400/30 bg-warning-400/10 text-warning-400',
      },
    },
    defaultVariants: { variant: 'default' },
  },
)

export function Badge({ variant, className, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}
