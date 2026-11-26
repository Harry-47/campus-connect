import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { errorMessage } from '@/lib/utils'

/**
 * One wrapper for every write in the app:
 *  - shows a success toast (optional)
 *  - shows the error message as a toast
 *  - refreshes the listed React Query caches
 */
export function useAppMutation(mutationFn, { invalidate = [], success, onSuccess } = {}) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: (data, vars) => {
      invalidate.forEach((queryKey) => queryClient.invalidateQueries({ queryKey }))
      if (success) toast.success(typeof success === 'function' ? success(data, vars) : success)
      onSuccess?.(data, vars)
    },
    onError: (err) => toast.error(errorMessage(err)),
  })
}
