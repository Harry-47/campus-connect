import { AlertTriangle, Loader2 } from 'lucide-react'
import { Button, Card, Skeleton } from '@/components/ui'
import { errorMessage } from '@/lib/utils'

export function FullPageLoader() {
  return (
    <div className="grid min-h-screen place-items-center">
      <Loader2 className="h-8 w-8 animate-spin text-brand-400" />
    </div>
  )
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <Card className="flex flex-col items-center px-6 py-12 text-center">
      {Icon && (
        <span className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-brand-500/10 text-brand-300 ring-1 ring-brand-400/20">
          <Icon className="h-6 w-6" />
        </span>
      )}
      <h3 className="text-base font-semibold">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-ink-400">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </Card>
  )
}

export function ErrorState({ error, onRetry }) {
  return (
    <Card className="flex flex-col items-center px-6 py-10 text-center">
      <AlertTriangle className="mb-3 h-8 w-8 text-danger-400" />
      <h3 className="font-semibold">Couldn't load this</h3>
      <p className="mt-1 text-sm text-ink-400">{errorMessage(error)}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-4" onClick={onRetry}>
          Try again
        </Button>
      )}
    </Card>
  )
}

export function ListSkeleton({ rows = 3, className = 'h-28' }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className={className} />
      ))}
    </div>
  )
}

// Renders loading / error / empty / data in one place so pages stay clean.
export function QueryState({ query, empty, skeleton, children }) {
  if (query.isLoading) return skeleton ?? <ListSkeleton />
  if (query.isError) return <ErrorState error={query.error} onRetry={query.refetch} />
  const data = query.data
  if (empty && (!data || (Array.isArray(data) && data.length === 0))) return empty
  return children(data)
}
