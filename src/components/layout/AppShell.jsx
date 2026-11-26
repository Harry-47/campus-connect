import { NavLink, Outlet, Link } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { signOut } from '@/services/auth'
import { mainNav, adminNav, mobileNav } from '@/config/navigation'
import { useAnnouncementAlerts } from '@/hooks/useAnnouncements'
import { Avatar, buttonVariants } from '@/components/ui'
import { RoleBadge } from '@/components/common/RoleBadge'
import { cn } from '@/lib/utils'
import { Logo } from './Logo'
import { AssistantWidget } from '@/components/assistant/AssistantWidget'

const linkClass = ({ isActive }) =>
  cn(
    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
    isActive ? 'bg-brand-600/20 text-brand-200 ring-1 ring-brand-400/30' : 'text-ink-300 hover:bg-white/5 hover:text-ink-50',
  )

function NavSection({ title, items }) {
  return (
    <div className="space-y-1">
      {title && <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-400/80">{title}</p>}
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink key={to} to={to} end={end} className={linkClass}>
          <Icon className="h-[18px] w-[18px]" />
          {label}
        </NavLink>
      ))}
    </div>
  )
}

function UserCard() {
  const { profile, isAdmin } = useAuth()
  if (!profile) return null
  return (
    <div className="glass flex items-center gap-3 rounded-2xl p-3">
      <Link to={`/u/${profile.username}`} className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar name={profile.full_name || profile.username} isAdmin={isAdmin} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-ink-50">{profile.full_name || profile.username}</p>
          <RoleBadge profile={profile} compact />
        </div>
      </Link>
      <button onClick={signOut} aria-label="Sign out" className="rounded-lg p-2 text-ink-400 hover:bg-white/10 hover:text-danger-400">
        <LogOut className="h-4 w-4" />
      </button>
    </div>
  )
}

// Layout for every signed-in page: sidebar (desktop), top bar + bottom nav (mobile).
export function AppShell() {
  const { isAdmin, profile } = useAuth()
  useAnnouncementAlerts()

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="glass-strong fixed inset-y-3 left-3 z-30 hidden w-64 flex-col gap-6 rounded-3xl p-4 lg:flex">
        <Logo to="/home" className="shrink-0 border-b border-white/10 px-2 pb-4 pt-1" />
        {/* p-1 keeps the active item's ring from being clipped by the scroll container */}
        <nav className="-mt-2 flex-1 space-y-6 overflow-y-auto p-1">
          <NavSection items={mainNav} />
          {isAdmin && <NavSection title="Admin" items={adminNav} />}
        </nav>
        <UserCard />
      </aside>

      {/* Mobile top bar */}
      <header className="glass-strong relative z-30 flex items-center justify-between gap-2 rounded-b-2xl px-4 py-3 lg:hidden">
        <Logo to="/home" />
        <div className="flex shrink-0 items-center gap-2">
          {isAdmin && (
            <Link to="/admin" className={buttonVariants({ variant: 'gold', size: 'sm' })}>
              Admin
            </Link>
          )}
          {profile && (
            <Link to={`/u/${profile.username}`}>
              <Avatar name={profile.full_name || profile.username} isAdmin={isAdmin} />
            </Link>
          )}
        </div>
      </header>

      <main className="px-4 pb-28 pt-6 lg:pb-10 lg:pl-[18.5rem] lg:pr-8 lg:pt-8">
        <div className="mx-auto max-w-5xl">
          <Outlet />
        </div>
      </main>

      <AssistantWidget />

      {/* Mobile bottom nav */}
      <nav className="glass-strong fixed inset-x-3 bottom-3 z-30 flex items-center justify-around rounded-2xl px-2 py-2 lg:hidden">
        {mobileNav.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn('flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[10px] font-medium', isActive ? 'text-brand-300' : 'text-ink-400')
            }
          >
            <Icon className="h-5 w-5" />
            {label}
          </NavLink>
        ))}
        <button onClick={signOut} className="flex flex-col items-center gap-0.5 px-3 py-1.5 text-[10px] font-medium text-ink-400">
          <LogOut className="h-5 w-5" />
          Logout
        </button>
      </nav>
    </div>
  )
}
