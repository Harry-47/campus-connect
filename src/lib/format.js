import { format, formatDistanceToNowStrict, isPast } from 'date-fns'

export const timeAgo = (date) => `${formatDistanceToNowStrict(new Date(date))} ago`
export const fullDateTime = (date) => format(new Date(date), "EEE, d MMM yyyy 'at' h:mm a")
export const shortDate = (date) => format(new Date(date), 'd MMM yyyy')
export const timeOnly = (date) => format(new Date(date), 'h:mm a')
export const isPastDate = (date) => isPast(new Date(date))

// For <input type="datetime-local"> values
export const toLocalInput = (date) => (date ? format(new Date(date), "yyyy-MM-dd'T'HH:mm") : '')

// "Dr. Ahmed Khan" → "Dr. Ahmed", "Ali Raza" → "Ali" (keeps titles like Dr./Prof. with the name)
export const firstName = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  return /\.$|^(dr|prof|mr|ms|mrs|engr)$/i.test(parts[0] ?? '') ? parts.slice(0, 2).join(' ') : parts[0] ?? ''
}

export const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?'
