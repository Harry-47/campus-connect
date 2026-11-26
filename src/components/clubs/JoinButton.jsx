import { Check, Plus } from 'lucide-react'
import { Button } from '@/components/ui'
import { useMyMemberships, useToggleMembership } from '@/hooks/useClubs'

export function JoinButton({ club, size = 'sm', className }) {
  const { isMember } = useMyMemberships()
  const toggle = useToggleMembership()
  const joined = isMember(club.id)

  return (
    <Button
      size={size}
      variant={joined ? 'secondary' : 'primary'}
      loading={toggle.isPending}
      className={className}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        toggle.mutate({ club, isMember: joined })
      }}
    >
      {joined ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
      {joined ? 'Joined' : 'Join'}
    </Button>
  )
}
