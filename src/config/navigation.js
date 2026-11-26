import { Bookmark, CalendarDays, Home, LayoutDashboard, Megaphone, ShieldCheck, Users, Inbox } from 'lucide-react'

// Sidebar + mobile nav items. `admin: true` items only show for admins.
export const mainNav = [
  { to: '/home', label: 'Home', icon: Home },
  { to: '/clubs', label: 'Clubs', icon: Users },
  { to: '/announcements', label: 'Announcements', icon: Megaphone },
  { to: '/events', label: 'Events', icon: CalendarDays },
  { to: '/bookmarks', label: 'Saved', icon: Bookmark },
]

export const adminNav = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/requests', label: 'Club requests', icon: Inbox },
  { to: '/admin/moderators', label: 'Moderators', icon: ShieldCheck },
]

// Bottom bar on phones (max 5 items)
export const mobileNav = mainNav.slice(0, 4)
