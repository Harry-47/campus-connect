# Campus Connect · UOS CS

A Reddit-style community platform for the **Department of Computer Science, University of Sargodha**:
topic clubs with discussion feeds, official announcements, a department event calendar and an
**AI Campus Assistant** — with role-based access for **Students**, **Club Moderators** and
**Admins (HOD, Head CR, Head GR)**.

Built for the Air Nexus 2026 Webathon.

**Live demo:** https://campus-connect-three-beta.vercel.app

## Features

| Area | What works |
|---|---|
| Auth | Sign up / sign in. **Only `@uos.edu.pk` emails** (checked in the UI *and* by a database trigger). Sign-out affects this device only. |
| Clubs | Explore, search, join / leave, member counts. **Students request** new clubs (admin approval → requester becomes first moderator); **admins create** clubs directly. |
| Discussions | Text, link and file/image posts · threaded comments & replies · up/down votes · bookmarks · live comments (Realtime). |
| Moderation | Moderators pin / delete posts & comments **only in their assigned clubs**. Admins can moderate every club. |
| Announcements | Admins publish with text, link, attachment, pin. Date + time shown. Live toast for everyone when one is published. |
| Events | Month calendar + Upcoming / Past lists. Admins create, edit, cancel / restore, delete. "Add to calendar" (.ics). |
| Admin | Dashboard stats + chart · approve / reject club requests · assign / remove moderators · create clubs. |
| **AI Campus Assistant** | Gemini-powered chat on every page ("Ask AI"). Answers how-to questions and questions about clubs, events and announcements, tailored to the user's role, with clickable links and 3 follow-up suggestions. |
| UX | Liquid-glass dark theme (graphite · blue · metallic gold), custom crest logo, responsive (sidebar on desktop, bottom nav on mobile), loading / empty / error states, toasts. |

## AI Campus Assistant

```
Browser (Ask AI chat)
   │  question + user's login token
   ▼
/api/assistant  (Vercel serverless function — Gemini key stays here, never in the browser)
   ├─ verifies the token with Supabase Auth → who is asking (name, role, joined & moderated clubs)
   ├─ platform guide        api/_lib/knowledge.js  (roles, pages, how-tos, rules)
   ├─ live snapshot         clubs, moderators, upcoming events, announcements  (cached 60 s)
   └─ Google Gemini  →  { answer (markdown), suggestions[3] }
```

- **Role-aware:** a student asking "can I publish an announcement?" is told only admins can, and who to ask.
- **Caching:** platform snapshot cached 60 s on the server; repeated questions answered from a 10-minute browser cache; chat history saved per user.
- **Safety:** signed-in users only, 15 questions / minute per user, 500-character limit, answers grounded only in the guide + live data.
- **Resilient:** if the configured model is missing, overloaded or slow (15 s timeout), it falls back to the next Gemini model automatically.
- **Edit what it knows:** change `api/_lib/knowledge.js`.

## Roles & access control

Access control is enforced in **PostgreSQL Row Level Security**, not just hidden buttons —
a student calling the API directly still cannot delete someone else's post or publish an announcement.

| Action | Student | Moderator (own club) | Admin |
|---|:-:|:-:|:-:|
| Join clubs, post, comment, vote, save, ask the assistant | ✅ | ✅ | ✅ |
| Request a new club | ✅ | ✅ | — (creates directly) |
| Delete others' posts/comments, pin posts | ❌ | ✅ | ✅ (all clubs) |
| Create clubs, approve requests, assign moderators | ❌ | ❌ | ✅ |
| Announcements & events | view | view | manage |

Moderator is a row in `club_moderators (club_id, user_id)`, so the role is scoped per club.
Posting and commenting in a club requires membership, for every role.

## Tech stack

React 19 · Vite · Tailwind CSS v4 · TanStack React Query · React Router · Supabase (Postgres, Auth, Storage, Realtime) · Google Gemini API · Vercel (hosting + serverless function) · Recharts · lucide-react · date-fns · class-variance-authority

## Project structure

```
api/
  assistant.js      POST /api/assistant — Gemini call, auth check, rate limit, model fallback
  _lib/knowledge.js platform guide + system prompt for the assistant
  _lib/context.js   who is asking + cached live snapshot from Supabase
supabase/
  schema.sql        tables, RLS policies, triggers, RPC functions, storage, realtime, grants
  grants.sql        table privileges (already included in schema.sql)
  seed.sql          demo clubs/events/announcements + admin promotion
src/
  styles/theme.css  ALL design tokens (colors, fonts, glass effects) — single source of truth
  config/           navigation items
  lib/              supabase client, helpers, query keys, .ics export, tiny markdown renderer
  context/          AuthContext (session, profile, isAdmin)
  services/         every database / API call, one file per area (pages never call Supabase directly)
  hooks/            React Query hooks per feature + useAppMutation, useForm, useDebounce, useAssistant
  components/
    ui/             reusable primitives with variants (Button, Card, Badge, Field, Modal, Tabs, Avatar)
    layout/         AppShell, route guards, auth layout, crest logo
    common/         empty/error/loading states, role badge, user link, file input, attachment
    assistant/      Ask AI chat widget
    clubs/ posts/ comments/ announcements/ events/   feature components
  pages/            one file per route (+ admin/)
```

Data flow: **page → hook (React Query) → service → Supabase / API**.

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

`.env` values:

| Variable | Where it's used |
|---|---|
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` | browser + assistant function |
| `VITE_ALLOWED_EMAIL_DOMAIN` | sign-up check (`uos.edu.pk`) |
| `GEMINI_API_KEY` | assistant function only — **no `VITE_` prefix, never shipped to the browser** |
| `GEMINI_MODEL` | optional, e.g. `gemini-3.5-flash-lite` (falls back automatically) |

In `npm run dev`, a small Vite plugin (`vite.config.js`) runs `api/*.js` locally, so the assistant works without Vercel.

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
| student@uos.edu.pk | Student (moderator of *Open Source Society*) |

Password for all demo accounts (test accounts only): `Uos@demo26`

## Deploy (Vercel)

1. Import the GitHub repo (preset: Vite).
2. Environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_ALLOWED_EMAIL_DOMAIN`, `GEMINI_API_KEY`, `GEMINI_MODEL`.
3. Deploy. `api/assistant.js` becomes a serverless function automatically; `vercel.json` sends every non-`/api` route to `index.html` so deep links work.
4. Supabase → Authentication → URL Configuration → set **Site URL** to the Vercel URL.

Every push to `main` redeploys automatically.
