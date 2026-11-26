import { Link } from 'react-router-dom'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { FileText, Inbox, MessageSquare, ShieldCheck, Users, UsersRound } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { PageHeader } from '@/components/common/PageHeader'
import { ErrorState, ListSkeleton } from '@/components/common/States'
import { buttonVariants, Card } from '@/components/ui'
import { useStats } from '@/hooks/useProfiles'

function StatCard({ icon: Icon, label, value, accent = false }) {
  return (
    <Card variant={accent ? 'highlight' : 'glass'} padding="md">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-ink-400">{label}</p>
        <Icon className={accent ? 'h-4 w-4 text-gold-400' : 'h-4 w-4 text-brand-400'} />
      </div>
      <p className="mt-2 font-display text-3xl font-bold text-ink-50">{value}</p>
    </Card>
  )
}

export default function AdminDashboard() {
  const { profile } = useAuth()
  const { data, isLoading, isError, error, refetch } = useStats()

  if (isLoading) return <ListSkeleton rows={3} />
  if (isError) return <ErrorState error={error} onRetry={refetch} />

  return (
    <>
      <PageHeader
        eyebrow={profile.admin_title || 'Admin'}
        title="Admin dashboard"
        description="Platform overview and quick actions."
        actions={
          <>
            <Link to="/admin/requests" className={buttonVariants({ variant: 'gold' })}><Inbox className="h-4 w-4" /> Review requests</Link>
            <Link to="/admin/moderators" className={buttonVariants({ variant: 'secondary' })}><ShieldCheck className="h-4 w-4" /> Moderators</Link>
          </>
        }
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard icon={Inbox} label="Pending requests" value={data.pending} accent />
        <StatCard icon={UsersRound} label="Students" value={data.users} />
        <StatCard icon={Users} label="Clubs" value={data.clubs} />
        <StatCard icon={FileText} label="Posts" value={data.posts} />
        <StatCard icon={MessageSquare} label="Comments" value={data.comments} />
      </div>
      <Card padding="lg" className="mt-6">
        <h2 className="mb-4 font-semibold">Members per club</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.clubRows} margin={{ left: -20 }}>
              <XAxis dataKey="name" tick={{ fill: 'var(--color-ink-400)', fontSize: 11 }} interval={0} tickFormatter={(n) => (n.length > 12 ? `${n.slice(0, 11)}…` : n)} />
              <YAxis allowDecimals={false} tick={{ fill: 'var(--color-ink-400)', fontSize: 11 }} />
              <Tooltip
                cursor={{ fill: 'rgb(255 255 255 / 0.04)' }}
                contentStyle={{ background: 'var(--color-ink-900)', border: '1px solid rgb(255 255 255 / 0.1)', borderRadius: 12, color: 'var(--color-ink-100)' }}
              />
              <Bar dataKey="member_count" name="Members" fill="var(--color-brand-500)" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </>
  )
}
