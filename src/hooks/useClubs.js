import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/context/AuthContext'
import { queryKeys } from '@/lib/queryKeys'
import * as clubs from '@/services/clubs'
import { useAppMutation } from './useAppMutation'

export const useClubs = () => useQuery({ queryKey: queryKeys.clubs, queryFn: clubs.listClubs, staleTime: 60_000 })

export const useClub = (slug) =>
  useQuery({ queryKey: queryKeys.club(slug), queryFn: () => clubs.getClubBySlug(slug), enabled: !!slug })

export const useClubMembers = (clubId) =>
  useQuery({ queryKey: queryKeys.clubMembers(clubId), queryFn: () => clubs.listClubMembers(clubId), enabled: !!clubId })

// Returns a Set of club ids the current user joined + an isMember() helper.
export function useMyMemberships() {
  const { user } = useAuth()
  const query = useQuery({
    queryKey: queryKeys.myMemberships(user?.id),
    queryFn: () => clubs.listMyMemberships(user.id),
    enabled: !!user,
  })
  const ids = query.data ?? []
  return { ...query, ids, isMember: (clubId) => ids.includes(clubId) }
}

export function useCreateClub() {
  const { user } = useAuth()
  return useAppMutation((vars) => clubs.createClub({ ...vars, userId: user.id }), {
    invalidate: [queryKeys.clubs, ['memberships'], ['stats']],
    success: (club) => `${club.name} created`,
  })
}

export function useToggleMembership() {
  const { user } = useAuth()
  return useAppMutation(
    ({ club, isMember }) => (isMember ? clubs.leaveClub(club.id, user.id) : clubs.joinClub(club.id, user.id)),
    {
      invalidate: [queryKeys.myMemberships(user?.id), queryKeys.clubs, ['clubs'], ['club-members'], ['posts', 'home']],
      success: (_d, { club, isMember }) => (isMember ? `Left ${club.name}` : `Joined ${club.name}`),
    },
  )
}
