import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

// Merge class names and resolve Tailwind conflicts: cn('p-2', cond && 'p-4') → 'p-4'
export const cn = (...inputs) => twMerge(clsx(inputs))

// Turns a Supabase/Postgres error into a short, readable message for toasts.
export const errorMessage = (error) => error?.message?.replace(/^.*?exception:\s*/i, '') || 'Something went wrong'

export const ALLOWED_EMAIL_DOMAIN = import.meta.env.VITE_ALLOWED_EMAIL_DOMAIN || 'uos.edu.pk'

export const isAllowedEmail = (email) => email.trim().toLowerCase().endsWith(`@${ALLOWED_EMAIL_DOMAIN}`)
