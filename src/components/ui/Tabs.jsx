import { cn } from '@/lib/utils'

// Segmented control. tabs = [{ value, label, icon? }]
export function Tabs({ tabs, value, onChange, className }) {
  return (
    <div className={cn('glass inline-flex rounded-xl p-1', className)} role="tablist">
      {tabs.map(({ value: v, label, icon: Icon }) => (
        <button
          key={v}
          role="tab"
          aria-selected={value === v}
          onClick={() => onChange(v)}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition cursor-pointer',
            value === v ? 'bg-brand-600 text-white shadow' : 'text-ink-400 hover:text-ink-100',
          )}
        >
          {Icon && <Icon className="h-4 w-4" />}
          {label}
        </button>
      ))}
    </div>
  )
}
