import { cn } from '@/lib/utils'

const control =
  'w-full rounded-xl border border-white/10 bg-ink-950/50 px-3.5 py-2.5 text-sm text-ink-50 placeholder:text-ink-500 transition focus:border-brand-400/70 focus:bg-ink-950/70 focus:outline-none focus:ring-4 focus:ring-brand-500/15 disabled:opacity-60'

export const Input = ({ className, ...props }) => <input className={cn(control, className)} {...props} />

export const Textarea = ({ className, rows = 4, ...props }) => (
  <textarea rows={rows} className={cn(control, 'resize-y', className)} {...props} />
)

export const Select = ({ className, children, ...props }) => (
  <select className={cn(control, 'appearance-none', className)} {...props}>
    {children}
  </select>
)

// Label + control + hint/error, so every form field looks the same.
export function Field({ label, htmlFor, hint, error, children, className }) {
  return (
    <div className={cn('space-y-1.5', className)}>
      {label && (
        <label htmlFor={htmlFor} className="block text-xs font-medium uppercase tracking-wide text-ink-300">
          {label}
        </label>
      )}
      {children}
      {error ? <p className="text-xs text-danger-400">{error}</p> : hint && <p className="text-xs text-ink-500">{hint}</p>}
    </div>
  )
}
