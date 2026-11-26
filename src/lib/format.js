import { format, formatDistanceToNowStrict, isPast } from 'date-fns'

export const timeAgo = (date) => `${formatDistanceToNowStrict(new Date(date))} ago`
export const fullDateTime = (date) => format(new Date(date), "EEE, d MMM yyyy 'at' h:mm a")
export const shortDate = (date) => format(new Date(date), 'd MMM yyyy')
export const timeOnly = (date) => format(new Date(date), 'h:mm a')
export const isPastDate = (date) => isPast(new Date(date))

// For <input type="datetime-local"> values
export const toLocalInput = (date) => (date ? format(new Date(date), "yyyy-MM-dd'T'HH:mm") : '')

export const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?'
