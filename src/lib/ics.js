// Builds an .ics calendar file so students can add an event to Google/Outlook/Apple Calendar.
const stamp = (d) => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
const escapeText = (s = '') => s.replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n')

export function downloadIcs(event) {
  const end = event.ends_at || new Date(new Date(event.starts_at).getTime() + 60 * 60 * 1000)
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Campus Connect//UOS CS//EN',
    'BEGIN:VEVENT',
    `UID:${event.id}@campus-connect`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(event.starts_at)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${escapeText(event.title)}`,
    `DESCRIPTION:${escapeText(event.description)}`,
    `LOCATION:${escapeText(event.venue)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  const a = Object.assign(document.createElement('a'), { href: url, download: `${event.title}.ics` })
  a.click()
  URL.revokeObjectURL(url)
}
