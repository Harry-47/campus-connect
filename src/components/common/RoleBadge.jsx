import { Crown, Shield } from 'lucide-react'
import { Badge } from '@/components/ui'

// Admin title (HOD / Head CR / Head GR) in gold, "Mod" in blue, nothing for students
// unless `compact` (then shows "Student" label under the name).
export function RoleBadge({ profile, isMod = false, compact = false }) {
  if (!profile) return null
  if (profile.role === 'admin')
    return (
      <Badge variant="gold">
        <Crown className="h-3 w-3" />
        {profile.admin_title || 'Admin'}
      </Badge>
    )
  if (isMod)
    return (
      <Badge variant="brand">
        <Shield className="h-3 w-3" />
        Mod
      </Badge>
    )
  return compact ? <span className="text-xs text-ink-400">Student{profile.semester ? ` · Sem ${profile.semester}` : ''}</span> : null
}
