import { useQuery } from '@tanstack/react-query'
import { useAuth } from '@/context/AuthContext'
import { queryKeys } from '@/lib/queryKeys'
import * as requests from '@/services/requests'
import { useAppMutation } from './useAppMutation'

export function useMyRequests() {
  const { user } = useAuth()
  return useQuery({ queryKey: queryKeys.myRequests(user?.id), queryFn: () => requests.listMyRequests(user.id), enabled: !!user })
}

export const useAllRequests = () => useQuery({ queryKey: queryKeys.allRequests, queryFn: requests.listAllRequests })

export function useCreateRequest() {
  const { user } = useAuth()
  return useAppMutation((vars) => requests.createClubRequest({ ...vars, userId: user.id }), {
    invalidate: [['requests']],
    success: 'Request sent to admins',
  })
}

const REVIEW_KEYS = [['requests'], queryKeys.clubs, ['stats'], ['memberships'], ['moderation']]

export const useApproveRequest = () =>
  useAppMutation(({ id, note }) => requests.approveRequest(id, note), { invalidate: REVIEW_KEYS, success: 'Club approved and created' })

export const useRejectRequest = () =>
  useAppMutation(({ id, note }) => requests.rejectRequest(id, note), { invalidate: REVIEW_KEYS, success: 'Request rejected' })
