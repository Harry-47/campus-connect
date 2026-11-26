import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/context/AuthContext'
import { queryKeys } from '@/lib/queryKeys'
import * as mods from '@/services/moderators'
import { useAppMutation } from './useAppMutation'

// canModerate(clubId) → true for admins and for that club's moderators.
export function useMyModeration() {
  const { user, isAdmin } = useAuth()
  const query = useQuery({
    queryKey: queryKeys.myModeration(user?.id),
    queryFn: () => mods.listMyModeration(user.id),
    enabled: !!user,
  })
  const ids = query.data ?? []
  return { ...query, ids, canModerate: (clubId) => isAdmin || ids.includes(clubId) }
}

export const useClubModerators = (clubId) =>
  useQuery({ queryKey: queryKeys.clubModerators(clubId), queryFn: () => mods.listClubModerators(clubId), enabled: !!clubId })

export const useAllModerators = () => useQuery({ queryKey: queryKeys.allModerators, queryFn: mods.listAllModerators })

export const useUserSearch = (q) =>
  useQuery({ queryKey: queryKeys.userSearch(q), queryFn: () => mods.searchUsers(q), enabled: q.trim().length >= 2 })

const MOD_KEYS = [queryKeys.allModerators, ['club-moderators'], ['moderation']]

export function useAssignModerator() {
  const { user } = useAuth()
  return useAppMutation((vars) => mods.assignModerator({ ...vars, assignedBy: user.id }), {
    invalidate: MOD_KEYS,
    success: 'Moderator assigned',
  })
}

export const useRemoveModerator = () =>
  useAppMutation(mods.removeModerator, { invalidate: MOD_KEYS, success: 'Moderator removed' })
