import { cva } from 'class-variance-authority'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

// Each variant owns its look + hover/active effects. Usage: <Button variant="gold" size="sm">
export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl font-medium transition-all duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 cursor-pointer',
  {
    variants: {
      variant: {
        primary:
          'bg-brand-600 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.2),0_8px_24px_-10px_var(--color-brand-500)] hover:bg-brand-500',
        secondary: 'glass text-ink-100 hover:bg-white/10',
        gold: 'bg-gold-metal text-ink-950 font-semibold shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_8px_24px_-12px_var(--color-gold-500)] hover:brightness-110',
        ghost: 'text-ink-300 hover:bg-white/[0.06] hover:text-ink-50',
        danger: 'bg-danger-500/15 text-danger-400 border border-danger-500/30 hover:bg-danger-500/25',
        outline: 'border border-white/15 text-ink-100 hover:border-brand-400/60 hover:text-brand-300',
      },
      size: {
        sm: 'h-8 px-3 text-xs',
        md: 'h-10 px-4 text-sm',
        lg: 'h-12 px-6 text-base',
        icon: 'h-9 w-9',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

export function Button({ variant, size, loading = false, className, children, disabled, ...props }) {
  return (
    <button className={cn(buttonVariants({ variant, size }), className)} disabled={disabled || loading} {...props}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  )
}
