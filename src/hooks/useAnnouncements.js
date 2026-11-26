import { useEffect } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/lib/queryKeys'
import * as api from '@/services/announcements'
import { useAppMutation } from './useAppMutation'

export const useAnnouncements = () =>
  useQuery({ queryKey: queryKeys.announcements, queryFn: api.listAnnouncements, staleTime: 60_000 })

export const useSaveAnnouncement = () =>
  useAppMutation(api.saveAnnouncement, {
    invalidate: [queryKeys.announcements],
    success: (_d, v) => (v.id ? 'Announcement updated' : 'Announcement published'),
  })

export const useDeleteAnnouncement = () =>
  useAppMutation(api.deleteAnnouncement, { invalidate: [queryKeys.announcements], success: 'Announcement deleted' })

// Mounted once in the app shell: shows a toast to everyone when an admin publishes.
export function useAnnouncementAlerts() {
  const queryClient = useQueryClient()
  useEffect(
    () =>
      api.subscribeToAnnouncements((a) => {
        queryClient.invalidateQueries({ queryKey: queryKeys.announcements })
        toast.info(`New announcement: ${a.title}`)
      }),
    [queryClient],
  )
}
