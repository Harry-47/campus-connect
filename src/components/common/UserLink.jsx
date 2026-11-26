import { Link } from 'react-router-dom'
import { Avatar } from '@/components/ui'
import { RoleBadge } from './RoleBadge'

// Avatar + name + role badge, linking to the profile. Used in posts, comments, lists.
export function UserLink({ user, isMod, showAvatar = true, size = 'xs' }) {
  if (!user) return <span className="text-sm text-ink-400">Department</span>
  return (
    <span className="inline-flex items-center gap-2">
      <Link to={`/u/${user.username}`} className="inline-flex items-center gap-2 text-sm font-medium text-ink-200 hover:text-brand-300">
        {showAvatar && <Avatar name={user.full_name || user.username} src={user.avatar_url} size={size} isAdmin={user.role === 'admin'} />}
        {user.full_name || user.username}
      </Link>
      <RoleBadge profile={user} isMod={isMod} />
    </span>
  )
}
