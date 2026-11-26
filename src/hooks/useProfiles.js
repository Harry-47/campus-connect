import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/lib/queryKeys'
import { getProfileByUsername, getStats } from '@/services/profiles'

export const useProfile = (username) =>
  useQuery({ queryKey: queryKeys.profile(username), queryFn: () => getProfileByUsername(username), enabled: !!username })

export const useStats = () => useQuery({ queryKey: queryKeys.stats, queryFn: getStats })

// Delays a fast-changing value (search box) so we don't query on every keystroke.
export function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return debounced
}
