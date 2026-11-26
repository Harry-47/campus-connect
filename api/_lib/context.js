// Fetches live data from Supabase for the assistant, using the asking user's own token,
// so Row Level Security still applies. The shared snapshot is cached in memory.

const SUPABASE_URL = () => process.env.VITE_SUPABASE_URL
const SUPABASE_KEY = () => process.env.VITE_SUPABASE_PUBLISHABLE_KEY

async function rest(path, token) {
  const res = await fetch(`${SUPABASE_URL()}/rest/v1/${path}`, {
    headers: { apikey: SUPABASE_KEY(), Authorization: `Bearer ${token}` },
  })
  if (!res.ok) throw new Error(`Supabase ${res.status} on ${path.split('?')[0]}`)
  return res.json()
}

const pkt = (d) =>
  new Date(d).toLocaleString('en-PK', { timeZone: 'Asia/Karachi', weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

// ---------- Who is asking (not cached: personal) ----------
export async function getUserContext(token) {
  const res = await fetch(`${SUPABASE_URL()}/auth/v1/user`, {
    headers: { apikey: SUPABASE_KEY(), Authorization: `Bearer ${token}` },
  })
  if (!res.ok) return null // expired or revoked session
  const authUser = await res.json()

  const [profiles, memberships, moderation] = await Promise.all([
    rest(`profiles?select=full_name,username,role,admin_title,semester&id=eq.${authUser.id}`, token),
    rest(`club_members?select=club:clubs(name)&user_id=eq.${authUser.id}`, token),
    rest(`club_moderators?select=club:clubs(name)&user_id=eq.${authUser.id}`, token),
  ])
  const p = profiles[0] ?? {}
  const role = p.role === 'admin' ? `Admin (${p.admin_title || 'admin'})` : moderation.length ? 'Student + Moderator' : 'Student'
  const names = (rows) => rows.map((r) => r.club?.name).filter(Boolean).join(', ') || 'none'

  return {
    id: authUser.id,
    summary: [
      `Name: ${p.full_name || p.username || 'Unknown'}`,
      `Role: ${role}`,
      p.semester ? `Semester: ${p.semester}` : null,
      `Member of: ${names(memberships)}`,
      `Moderates: ${names(moderation)}`,
    ]
      .filter(Boolean)
      .join('\n'),
  }
}

// ---------- Platform snapshot (same for everyone → cached) ----------
const SNAPSHOT_TTL_MS = 60_000
let cache = { at: 0, text: null }

export async function getPlatformSnapshot(token) {
  if (cache.text && Date.now() - cache.at < SNAPSHOT_TTL_MS) return cache.text

  const nowIso = new Date().toISOString()
  const [clubs, mods, events, announcements] = await Promise.all([
    rest('clubs?select=id,name,slug,icon,description,member_count,created_at&order=member_count.desc', token),
    rest('club_moderators?select=club_id,user:profiles!club_moderators_user_id_fkey(full_name,username)', token),
    rest(`events?select=title,venue,starts_at,status,description&starts_at=gte.${nowIso}&order=starts_at&limit=10`, token),
    rest('announcements?select=title,body,published_at,is_pinned&order=published_at.desc&limit=5', token),
  ])

  const modsByClub = mods.reduce((acc, m) => ((acc[m.club_id] ||= []).push(m.user?.full_name || m.user?.username), acc), {})

  const text = [
    `## Clubs (${clubs.length})`,
    ...clubs.map(
      (c) =>
        `- ${c.icon} ${c.name} → /clubs/${c.slug} · ${c.member_count} members · moderators: ${(modsByClub[c.id] || []).join(', ') || 'none yet'} · ${c.description}`,
    ),
    '',
    `## Upcoming events`,
    ...(events.length
      ? events.map((e) => `- ${e.title} · ${pkt(e.starts_at)} · ${e.venue}${e.status === 'cancelled' ? ' · CANCELLED' : ''} · ${e.description}`)
      : ['- none scheduled']),
    '',
    `## Latest announcements`,
    ...(announcements.length
      ? announcements.map((a) => `- ${a.is_pinned ? '[PINNED] ' : ''}${a.title} (${pkt(a.published_at)}): ${a.body.slice(0, 200)}`)
      : ['- none']),
    '',
    `Current time: ${pkt(nowIso)}`,
  ].join('\n')

  cache = { at: Date.now(), text }
  return text
}
