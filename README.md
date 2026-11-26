# Campus Connect · UOS CS

A Reddit-style community platform for the **Department of Computer Science, University of Sargodha**:
topic clubs with discussion feeds, official announcements, and a department event calendar —
with role-based access for **Students**, **Club Moderators** and **Admins (HOD, Head CR, Head GR)**.

Built for the Air Nexus 2026 Webathon.

**Live demo:** https://campus-connect-three-beta.vercel.app

## Features

| Area | What works |
|---|---|
| Auth | Sign up / sign in. **Only `@uos.edu.pk` emails** (checked in the UI *and* by a database trigger). |
| Clubs | Explore, search, join / leave, member counts. Students request new clubs (admin approval); admins create clubs directly. |
| Discussions | Text, link and file/image posts · threaded comments & replies · up/down votes · bookmarks · live comments (Realtime). |
| Moderation | Moderators pin / delete posts & comments **only in their assigned clubs**. |
| Announcements | Admins publish with text, link, attachment, pin. Date + time shown. Live toast for everyone when one is published. |
| Events | Month calendar + Upcoming / Past lists. Admins create, edit, cancel / restore, delete. "Add to calendar" (.ics). |
| Admin | Dashboard stats + chart · approve / reject club requests · assign / remove moderators. |
| UX | Liquid-glass dark theme, responsive (sidebar on desktop, bottom nav on mobile), loading / empty / error states, toasts. |

## Roles & access control

Access control is enforced in **PostgreSQL Row Level Security**, not just hidden buttons —
a student calling the API directly still cannot delete someone else's post or publish an announcement.

| Action | Student | Moderator (own club) | Admin |
|---|:-:|:-:|:-:|
| Join clubs, post, comment, vote, request clubs | ✅ | ✅ | ✅ |
| Delete others' posts/comments, pin posts | ❌ | ✅ | ✅ |
| Approve club requests, assign moderators | ❌ | ❌ | ✅ |
| Announcements & events | view | view | manage |

Moderator is a row in `club_moderators (club_id, user_id)`, so the role is scoped per club.

## Tech stack

React 19 · Vite · Tailwind CSS v4 · TanStack React Query · React Router · Supabase (Postgres, Auth, Storage, Realtime) · Recharts · lucide-react · date-fns · class-variance-authority

## Project structure

```
supabase/
  schema.sql        tables, RLS policies, triggers, RPC functions, storage, realtime
  seed.sql          demo clubs/events/announcements + admin promotion
src/
  styles/theme.css  ALL design tokens (colors, fonts, glass effects) — single source of truth
  lib/              supabase client, helpers, query keys, .ics export
  context/          AuthContext (session, profile, isAdmin)
  services/         every database call, one file per table (pages never call Supabase directly)
  hooks/            React Query hooks per feature + useAppMutation, useForm, useDebounce
  components/
    ui/             reusable primitives with variants (Button, Card, Badge, Field, Modal, Tabs, Avatar)
    layout/         AppShell, route guards, auth layout, logo
    common/         empty/error/loading states, role badge, user link, file input, attachment
    clubs/ posts/ comments/ announcements/ events/   feature components
  pages/            one file per route (+ admin/)
```

Data flow: **page → hook (React Query) → service → Supabase**.

## Run locally

```bash
npm install
cp .env.example .env     # fill VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY
npm run dev
```

### Supabase setup (once)

1. SQL Editor → run `supabase/schema.sql`.
2. SQL Editor → run **Part A** of `supabase/seed.sql`.
3. Authentication → Sign In / Providers → Email → turn **off** "Confirm email" (for the demo).
4. Sign up in the app with the demo emails below, then run **Part B** of `seed.sql`.

## Demo accounts

| Email | Role |
|---|---|
| hod@uos.edu.pk | Admin — HOD |
| cr@uos.edu.pk | Admin — Head CR |
| gr@uos.edu.pk | Admin — Head GR |
| mod@uos.edu.pk | Moderator of *Web Development* |
| student@uos.edu.pk | Student |

Password for all demo accounts (test accounts only): `Uos@demo26`

## Deploy (Vercel)

Import the GitHub repo → add the two `VITE_SUPABASE_*` env vars → Deploy.
`vercel.json` rewrites all routes to `index.html` so deep links work.
Then add the Vercel URL in Supabase → Authentication → URL Configuration → Site URL.
