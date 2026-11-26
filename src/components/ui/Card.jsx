import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'

export const cardVariants = cva('rounded-[var(--radius-glass)]', {
  variants: {
    variant: {
      glass: 'glass',
      solid: 'bg-ink-900/80 border border-white/5',
      highlight: 'glass !border-gold-500/30 shadow-[inset_0_1px_0_rgb(236_210_122/0.15),0_12px_32px_-16px_rgb(212_175_55/0.35)]',
      interactive: 'glass transition-all duration-200 hover:-translate-y-0.5 hover:!border-brand-400/30 hover:bg-white/[0.06]',
    },
    padding: { none: '', sm: 'p-4', md: 'p-5', lg: 'p-6 md:p-8' },
  },
  defaultVariants: { variant: 'glass', padding: 'md' },
})

export function Card({ variant, padding, className, as: Tag = 'div', ...props }) {
  return <Tag className={cn(cardVariants({ variant, padding }), className)} {...props} />
}
