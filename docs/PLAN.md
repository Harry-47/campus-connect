# Campus Connect — Build Plan (for team approval)

> A Reddit-like community platform for CS Department students: clubs, club feeds,
> official announcements and an event calendar, with role-based access control.

Deadlines: **GitHub repo 9:00 PM** · **Hosted link 10:00 PM** (9–10 PM is deploy-only).

---

## 0. What the judges score (from the challenge PDF) → what we do about it

| Criterion | Weight | Our response |
|---|---:|---|
| Functional implementation | 30% | Every core requirement (A–D) works end to end against the database. No dead buttons. |
| UI/UX & responsiveness | 20% | shadcn/ui + Tailwind, one consistent design, mobile bottom nav, loading/empty/error states, toasts. |
| Code quality & organization | 15% | Clear folders: `pages / components / services / context`. One service file per table. |
| Backend & DB integration | 15% | Supabase Postgres, SQL schema in repo, triggers, RPC functions, Storage, Realtime. |
| Role-based access control | 10% | Enforced **in the database (RLS)**, not only hidden buttons. UI also gates by role. |
| Code explanation | 10% | This doc + README + small, readable files every team member can explain. |

**Scope decision:** Leaflet/maps and EmailJS are dropped — they don't serve this problem.
Gemini AI is a **stretch** only (see §8). Recharts is used only for a small admin stats panel.

---

## 1. Architecture

```mermaid
flowchart LR
  subgraph Browser["React SPA (Vite) — hosted on Vercel"]
    UI[Pages + shadcn/ui components]
    CTX[AuthContext<br/>session + profile + role]
    SVC[services/*.js<br/>one file per table]
    UI --> CTX
    UI --> SVC
  end

  subgraph Supabase
    AUTH[Auth<br/>email + password]
    DB[(Postgres<br/>tables + RLS + RPC)]
    ST[Storage<br/>attachments bucket]
    RT[Realtime<br/>comments, announcements]
    EF[Edge Function<br/>Gemini TL;DR — stretch]
  end

  CTX -- signIn / signUp --> AUTH
  SVC -- select/insert/update via supabase-js --> DB
  SVC -- upload files --> ST
  RT -- live inserts --> UI
  SVC -. optional .-> EF
  AUTH -- trigger creates profile --> DB
```

Why this shape: there is **no custom server** to build or host. Supabase is the backend;
Row Level Security makes the database itself refuse actions a role isn't allowed to do.
The publishable key in the browser is safe because of RLS.

---

## 2. Roles & permissions

```mermaid
flowchart TB
  A["Admin<br/>(HOD · Head CR · Head GR)<br/>profiles.role = 'admin'"]
  M["Moderator<br/>row in club_moderators<br/>(per club)"]
  S["Student<br/>profiles.role = 'student'"]

  A -->|approve / reject| CR[Club requests]
  A -->|assign / remove| M
  A -->|create / edit / delete| AN[Announcements]
  A -->|create / edit / cancel| EV[Events]
  A -->|can also moderate| ALL[Any club]

  M -->|pin · delete posts · delete comments| OWN[Only their assigned clubs]

  S -->|join / leave| CL[Clubs]
  S -->|request new| CR
  S -->|post · comment · reply · vote · bookmark| FEED[Feeds of clubs they joined]
  S -->|view| AN
  S -->|view| EV
```

| Action | Student | Moderator (own club) | Admin |
|---|:-:|:-:|:-:|
| Browse clubs, announcements, events | ✅ | ✅ | ✅ |
| Join / leave club | ✅ | ✅ | ✅ |
| Request a new club | ✅ | ✅ | ✅ |
| Post / comment / reply (must be a member) | ✅ | ✅ | ✅ |
| Edit / delete **own** post or comment | ✅ | ✅ | ✅ |
| Delete **others'** posts/comments, pin posts | ❌ | ✅ own club only | ✅ all |
| Approve / reject club requests | ❌ | ❌ | ✅ |
| Assign / remove moderators | ❌ | ❌ | ✅ |
| Publish announcements | ❌ | ❌ | ✅ |
| Create / update / cancel events | ❌ | ❌ | ✅ |

"Moderator" is **not** a global role — it is a row `(club_id, user_id)` in `club_moderators`.
One student can moderate club A and be a normal member of club B. This is the correct model
for "moderators manage content within their assigned clubs only".

---

## 3. Database schema

```mermaid
erDiagram
  profiles ||--o{ club_members : joins
  profiles ||--o{ club_moderators : moderates
  profiles ||--o{ club_requests : requests
  profiles ||--o{ posts : writes
  profiles ||--o{ comments : writes
  profiles ||--o{ votes : casts
  profiles ||--o{ bookmarks : saves
  profiles ||--o{ announcements : publishes
  profiles ||--o{ events : creates
  clubs ||--o{ club_members : has
  clubs ||--o{ club_moderators : has
  clubs ||--o{ posts : contains
  posts ||--o{ comments : has
  comments ||--o{ comments : "replies (parent_id)"
  posts ||--o{ votes : receives
  posts ||--o{ bookmarks : receives

  profiles {
    uuid id PK "= auth.users.id"
    text full_name
    text username UK
    text avatar_url
    text role "student | admin"
    text admin_title "HOD | Head CR | Head GR | null"
    text semester
    timestamptz created_at
  }
  clubs {
    uuid id PK
    text name UK
    text slug UK
    text description
    text icon "emoji"
    uuid created_by FK
    timestamptz created_at
  }
  club_members {
    uuid club_id PK,FK
    uuid user_id PK,FK
    timestamptz joined_at
  }
  club_moderators {
    uuid club_id PK,FK
    uuid user_id PK,FK
    uuid assigned_by FK
    timestamptz assigned_at
  }
  club_requests {
    uuid id PK
    text name
    text description
    text reason
    uuid requested_by FK
    text status "pending | approved | rejected"
    uuid reviewed_by FK
    text review_note
    timestamptz created_at
    timestamptz reviewed_at
  }
  posts {
    uuid id PK
    uuid club_id FK
    uuid author_id FK
    text title
    text body
    text link_url
    text attachment_url
    bool is_pinned
    timestamptz created_at
    timestamptz updated_at
  }
  comments {
    uuid id PK
    uuid post_id FK
    uuid author_id FK
    uuid parent_id FK "null = top level"
    text body
    timestamptz created_at
  }
  votes {
    uuid post_id PK,FK
    uuid user_id PK,FK
    smallint value "+1 | -1"
  }
  bookmarks {
    uuid post_id PK,FK
    uuid user_id PK,FK
    timestamptz created_at
  }
  announcements {
    uuid id PK
    text title
    text body
    text link_url
    text attachment_url
    bool is_pinned
    uuid author_id FK
    timestamptz published_at
  }
  events {
    uuid id PK
    text title
    text description
    text venue
    timestamptz starts_at
    timestamptz ends_at
    text status "scheduled | cancelled"
    uuid created_by FK
    timestamptz created_at
  }
```

### Database logic (lives in `supabase/schema.sql`)

| Piece | Purpose |
|---|---|
| `handle_new_user()` trigger | On sign-up, creates the `profiles` row from sign-up metadata (name, username). |
| `is_admin()` | `SECURITY DEFINER` helper used by RLS policies. |
| `is_club_mod(club_id)` | True if the current user moderates that club **or** is admin. |
| `is_member(club_id)` | True if the current user joined that club. |
| `approve_club_request(id, note)` RPC | Atomically: mark request approved → create club → add requester as member + moderator. Admin-only. |
| `reject_club_request(id, note)` RPC | Admin-only. |
| `toggle_pin(post_id)` RPC | Moderator/admin of that club only (RLS can't restrict a single column, so pinning goes through a function). |
| `post_feed` view (`security_invoker`) | Posts joined with author, club, score (sum of votes), comment count. |
| Storage bucket `attachments` | Public read, authenticated upload — for post images/docs and announcement attachments. |
| Realtime | Enabled on `comments` and `announcements`. |

### Key RLS policies (summary)

- **profiles**: anyone signed in can read; users update only their own row; `role` can't be self-changed.
- **clubs**: read all; insert only via approve RPC / admin; update/delete admin.
- **club_members**: read all; insert/delete only where `user_id = auth.uid()`.
- **club_moderators**: read all; insert/delete admin only.
- **club_requests**: student inserts own; reads own; admin reads all.
- **posts**: read all; insert if `is_member(club_id)` and `author_id = auth.uid()`; update own; delete own **or** `is_club_mod(club_id)`.
- **comments**: same pattern, club resolved through the post.
- **votes / bookmarks**: user manages only own rows.
- **announcements / events**: read all; write admin only.

---

## 4. Pages & routes

| Route | Page | Who | Notes |
|---|---|---|---|
| `/` | Landing | public | Hero, 3 feature blocks, CTA. Redirects to `/home` if signed in. |
| `/login`, `/signup` | Auth | public | Sign-up collects full name, username, semester. |
| `/home` | My Feed | signed in | Posts from joined clubs + pinned announcement banner + "Upcoming events" side panel. |
| `/clubs` | Explore clubs | signed in | Search, member counts, Join/Leave button, "Request a club" button. |
| `/clubs/:slug` | Club page | signed in | Header, members, moderators list, post composer (members), feed sorted New/Top, pinned first. |
| `/posts/:id` | Post detail | signed in | Post, votes, bookmark, threaded comments + replies, live updates. Mod tools if allowed. |
| `/requests/new` | Request a club | signed in | Form → `club_requests`. Shows "My requests" with status. |
| `/announcements` | Announcements | signed in | List with date/time, link, attachment. Admin sees "New announcement". |
| `/events` | Event calendar | signed in | Month grid + Upcoming / Past tabs. Cancelled events shown struck-through. "Add to calendar" (.ics). Admin sees create/edit/cancel. |
| `/bookmarks` | Saved posts | signed in | Optional feature. |
| `/profile/:username` | Profile | signed in | Posts, joined clubs, role badge. |
| `/admin` | Admin dashboard | admin | Stat cards + small Recharts chart (posts per club). |
| `/admin/requests` | Club requests | admin | Approve / reject with note. |
| `/admin/moderators` | Moderators | admin | Pick club → search user → assign / remove. |

---

## 5. Folder structure

```
Campus connect/                      ← git repo root
├─ docs/
│  └─ PLAN.md                        ← this file
├─ supabase/
│  ├─ schema.sql                     ← tables, RLS, functions, triggers, storage, realtime (run once)
│  └─ seed.sql                       ← demo clubs, posts, events, announcements + admin promotion
├─ public/
│  └─ favicon.svg
├─ src/
│  ├─ main.jsx                       ← React root, Router, AuthProvider, Toaster
│  ├─ App.jsx                        ← all routes in one place
│  ├─ index.css                      ← Tailwind + shadcn theme tokens (light/dark)
│  ├─ lib/
│  │  ├─ supabase.js                 ← single Supabase client
│  │  ├─ utils.js                    ← cn() helper (shadcn)
│  │  ├─ format.js                   ← date/time + "2h ago" helpers
│  │  └─ ics.js                      ← build .ics file for "Add to calendar"
│  ├─ context/
│  │  └─ AuthContext.jsx             ← session, profile, isAdmin, signIn/signUp/signOut
│  ├─ services/                      ← ALL database calls live here (pages never call supabase directly)
│  │  ├─ clubs.js                    ← list, getBySlug, join, leave
│  │  ├─ requests.js                 ← create, listMine, listAll, approve, reject
│  │  ├─ moderators.js               ← list, assign, remove, isModOf
│  │  ├─ posts.js                    ← feed, byClub, get, create, delete, togglePin, vote, bookmark
│  │  ├─ comments.js                 ← listByPost (builds tree), create, delete, subscribe
│  │  ├─ announcements.js
│  │  ├─ events.js
│  │  ├─ storage.js                  ← uploadAttachment(file) → public URL
│  │  └─ stats.js                    ← admin dashboard numbers
│  ├─ components/
│  │  ├─ ui/                         ← shadcn generated (button, card, dialog, input, tabs, …)
│  │  ├─ layout/                     ← AppShell, Sidebar, Topbar, MobileNav, ProtectedRoute, AdminRoute
│  │  ├─ common/                     ← EmptyState, LoadingState, ErrorState, RoleBadge, UserAvatar, FileInput, ConfirmDialog
│  │  ├─ clubs/                      ← ClubCard, JoinButton, ClubHeader
│  │  ├─ posts/                      ← PostCard, PostComposer, VoteButtons, ModMenu
│  │  ├─ comments/                   ← CommentThread, CommentItem, CommentForm
│  │  ├─ announcements/              ← AnnouncementCard, AnnouncementForm
│  │  └─ events/                     ← CalendarGrid, EventCard, EventForm
│  └─ pages/
│     ├─ Landing.jsx  Login.jsx  Signup.jsx  NotFound.jsx
│     ├─ Home.jsx  Clubs.jsx  ClubDetail.jsx  PostDetail.jsx  RequestClub.jsx
│     ├─ Announcements.jsx  Events.jsx  Bookmarks.jsx  Profile.jsx
│     └─ admin/  AdminDashboard.jsx  ClubRequests.jsx  Moderators.jsx
├─ .env.example                      ← placeholders only
├─ .gitignore                        ← includes .env
├─ components.json                   ← shadcn config
├─ jsconfig.json                     ← "@/..." import alias
├─ vite.config.js
├─ vercel.json                       ← SPA rewrite so /clubs/x works on refresh
├─ package.json
└─ README.md                         ← setup, roles, demo accounts, screenshots
```

Rule for explainability: **pages → services → Supabase**. A page never writes SQL-ish
queries itself, so anyone can open `services/posts.js` and see every post query in one file.

---

## 6. Dependencies

Already have: Node 22, npm 10, git.

| Package | Why |
|---|---|
| `react`, `react-dom`, `vite` | scaffold (`npm create vite@latest . -- --template react`) |
| `react-router-dom` | routing — **missing from the original stack list** |
| `@supabase/supabase-js` | DB, auth, storage, realtime |
| `tailwindcss`, `@tailwindcss/vite` | Tailwind v4 via Vite plugin |
| shadcn/ui (CLI, copies components) | button, card, input, textarea, label, dialog, dropdown-menu, tabs, badge, avatar, select, sheet, skeleton, sonner, separator, tooltip, command |
| `lucide-react` | icons |
| `sonner` | toasts (installed by shadcn) |
| `date-fns` | date formatting + calendar month math |
| `recharts` | one admin chart |

**Not installing:** leaflet, react-leaflet, @emailjs/browser. `@google/genai` only inside the Edge Function if we do the AI stretch.

---

## 7. Build pipeline (3 hours → priority order)

P0 = must work for a complete submission. P1 = scores UX/optional points. P2 = stretch.

| Time | Block | Deliverable | Pri |
|---|---|---|---|
| 0:00–0:15 | Scaffold | Vite + Tailwind + shadcn + router + Supabase client, git init, push empty repo | P0 |
| 0:00–0:15 (parallel) | Database | Run `schema.sql` in Supabase SQL editor, create bucket, disable email confirmation | P0 |
| 0:15–0:35 | Auth + shell | Login/Signup, AuthContext, ProtectedRoute/AdminRoute, AppShell with sidebar + mobile nav | P0 |
| 0:35–1:05 | Clubs | Explore, join/leave, club page, request club, admin approve/reject | P0 |
| 1:05–1:40 | Feed | Post composer (text/link), club feed, post detail, comments + nested replies, delete own | P0 |
| 1:40–2:00 | Moderation | Admin assigns mods; mod pin/delete in own club; role badges | P0 |
| 2:00–2:20 | Announcements | Admin create (text/link/attachment), list with date/time | P0 |
| 2:20–2:40 | Events | Calendar grid + upcoming/past, admin create/update/cancel | P0 |
| 2:40–2:50 | Polish | Votes, bookmarks, home feed, empty/loading states, mobile check | P1 |
| 2:50–3:00 | Ship code | `seed.sql` run, README, final push to GitHub **before 9:00** | P0 |
| 9:00–10:00 | Deploy | Vercel import → env vars → add URL to Supabase auth redirect list → smoke test | P0 |

If time is left over (P2): Realtime comments, `.ics` export, admin stats chart, dark mode toggle, AI TL;DR.

Commit after every block so the 9:00 PM repo always has a working version.

---

## 8. "Stand out" ideas (ranked by value ÷ time)

1. **RLS-enforced RBAC demo** — in the presentation, show that a student calling the API directly to delete someone's post is rejected by the database. Directly hits the 10% RBAC criterion. *Cost: 0 extra code.*
2. **Personal home feed** — posts from your clubs + pinned announcement + next 3 events in one screen. Feels like a real product. *~10 min.*
3. **Live comments (Realtime)** — open the post on two screens, comment appears instantly. Great live demo. *~10 min.*
4. **Add to Google/Outlook calendar (.ics)** on every event. *~10 min.*
5. **Role badges** (HOD, Head CR, Mod) next to names everywhere. *~5 min.*
6. **Ctrl+K command palette** to jump to any club. *~15 min.*
7. **AI "TL;DR" of a long discussion** (Gemini via Supabase Edge Function, key kept server-side). Most "innovative" but adds a deploy step and a failure point. *~25 min — only if P0 is done by 2:20.*

---

## 9. Demo accounts (created by seed step)

| Role | Purpose |
|---|---|
| HOD (admin) | approve requests, assign mods, announcements, events |
| Head CR (admin) | same access as HOD |
| Student who is moderator of "Web Dev Club" | show scoped moderation |
| Plain student | show restrictions |

Credentials go in README for the judges (test accounts only).

---

## 10. Security checklist

- `.env` git-ignored; `.env.example` has placeholders.
- Only `VITE_SUPABASE_URL` + `VITE_SUPABASE_PUBLISHABLE_KEY` in the frontend. Never the service-role key.
- Every table has RLS enabled; every write policy checks `auth.uid()`.
- Gemini key (if used) only as a Supabase Edge Function secret.
- File uploads: size limit (5 MB) and type check on the client; bucket accepts authenticated uploads only.
