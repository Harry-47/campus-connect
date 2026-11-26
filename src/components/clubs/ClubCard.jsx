import { Link } from 'react-router-dom'
import { Users } from 'lucide-react'
import { Card } from '@/components/ui'
import { JoinButton } from './JoinButton'

export function ClubIcon({ icon, size = 'md' }) {
  const s = size === 'lg' ? 'h-16 w-16 text-3xl rounded-2xl' : 'h-12 w-12 text-2xl rounded-xl'
  return <span className={`grid shrink-0 place-items-center bg-gradient-to-br from-white/10 to-white/[0.02] ring-1 ring-white/10 ${s}`}>{icon}</span>
}

export function ClubCard({ club }) {
  return (
    <Link to={`/clubs/${club.slug}`}>
      <Card variant="interactive" className="flex h-full flex-col">
        <div className="flex items-start gap-3">
          <ClubIcon icon={club.icon} />
          <div className="min-w-0 flex-1">
            <h3 className="truncate font-semibold">{club.name}</h3>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-400">
              <Users className="h-3.5 w-3.5" /> {club.member_count} {club.member_count === 1 ? 'member' : 'members'}
            </p>
          </div>
        </div>
        <p className="mt-3 line-clamp-2 flex-1 text-sm text-ink-300">{club.description || 'No description yet.'}</p>
        <div className="mt-4 flex justify-end">
          <JoinButton club={club} />
        </div>
      </Card>
    </Link>
  )
}
