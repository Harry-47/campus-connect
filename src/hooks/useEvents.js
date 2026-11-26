import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/queryKeys'
import * as api from '@/services/events'
import { useAppMutation } from './useAppMutation'

// Returns all events plus pre-split upcoming / past lists.
export function useEvents() {
  const query = useQuery({ queryKey: queryKeys.events, queryFn: api.listEvents, staleTime: 60_000 })
  const { upcoming, past } = useMemo(() => {
    const now = Date.now()
    const all = query.data ?? []
    return {
      upcoming: all.filter((e) => new Date(e.ends_at || e.starts_at).getTime() >= now),
      past: all.filter((e) => new Date(e.ends_at || e.starts_at).getTime() < now).reverse(),
    }
  }, [query.data])
  return { ...query, upcoming, past }
}

export const useSaveEvent = () =>
  useAppMutation(api.saveEvent, { invalidate: [queryKeys.events], success: (_d, v) => (v.id ? 'Event updated' : 'Event created') })

export const useSetEventStatus = () =>
  useAppMutation(({ id, status }) => api.setEventStatus(id, status), {
    invalidate: [queryKeys.events],
    success: (_d, v) => (v.status === 'cancelled' ? 'Event cancelled' : 'Event restored'),
  })

export const useDeleteEvent = () => useAppMutation(api.deleteEvent, { invalidate: [queryKeys.events], success: 'Event deleted' })
