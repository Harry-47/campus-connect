import { Card } from '@/components/ui'

// Shown when .env is missing Supabase values, instead of a blank crash.
export function SetupScreen() {
  return (
    <div className="grid min-h-screen place-items-center p-4">
      <Card padding="lg" className="max-w-lg">
        <h1 className="text-xl font-bold">Connect Supabase</h1>
        <p className="mt-2 text-sm text-ink-300">
          Add <code className="text-brand-300">VITE_SUPABASE_URL</code> and <code className="text-brand-300">VITE_SUPABASE_PUBLISHABLE_KEY</code> to
          your <code>.env</code> file, then restart <code>npm run dev</code>.
        </p>
      </Card>
    </div>
  )
}
