# RITHI OS

Your personal operating system for college, projects, startups, freelancing, goals, and finance.

Built with Next.js 15 (App Router), TypeScript, Tailwind CSS v4, shadcn-style components, Supabase, Zustand, and Framer Motion.

---

## Phase 1 — what's included

- Full glassmorphism dark design system in the RITHI OS palette
- Supabase Auth: Google OAuth, email/password, and magic link
- Complete, production-grade PostgreSQL schema (14 migrations, incl. Storage buckets) covering every module in the spec, all with UUID primary keys, timestamps, and Row Level Security
- Floating sidebar, sticky topbar, mobile nav, Cmd+K command palette, notifications, user menu
- A fully wired, live-data Dashboard
- Settings / profile page

## Phase 2 — what's included

- **College Hub**: subjects, assignments (with status + priority), notes (pinnable), attendance tracking with live percentage, exam countdowns, internal marks — all tabs, all live Supabase CRUD
- **Daily Planner**: drag-and-drop Kanban task board (dnd-kit), task creation with category/priority/recurrence/duration, a working Pomodoro timer that logs sessions and awards XP, and a daily review form
- **Calendar**: full month/week/day/agenda views (react-big-calendar, dark-themed), manual event creation, and automatic read-only overlay of assignment deadlines + exam dates from College Hub
- **Focus Mode**: minimal distraction-free view showing your current in-progress task + Pomodoro timer

## Phase 3 — what's included

- **Project Manager**: project list with progress/status/tech-stack cards; a full detail page per project with Overview (progress slider, status, links, delete), a dynamic per-project Kanban board (dnd-kit, DB-backed columns), Milestones (XP on completion), Bugs, Notes & Ideas, and a Versions changelog timeline
- **Goal Tracker**: daily/weekly/monthly/yearly tabs, each goal with an inline expandable milestone checklist that auto-recalculates completion % and awards XP
- **Startup Vault**: idea cards with a full detail dialog covering problem, solution, target users, competitors, revenue model, MVP notes, roadmap, and research notes; status + priority tracking

## Phase 4 — what's included

- **Freelance CRM**: Leads pipeline (stage tracking), Clients, Meetings, Proposals (status flow), Payments (marking paid auto-logs income to Finance), Follow-ups
- **Finance**: transaction logging (income/expense/savings), category support, summary stat cards, Recharts-powered income vs. expense bar chart and expense-by-category pie chart
- **Analytics**: XP growth trend, tasks completed per day, productivity & mood trend (from daily reviews), time-by-category breakdown — all last-30-day windows, all Recharts
- **XP & Achievements**: level/progress header, streak display, achievement badge grid (10 seeded achievements, unlock state tracked), weekly/monthly challenges with progress logging

Phase 5 (AI Assistant, Developer Hub, final polish) will build on this exact foundation - no restructuring needed.

---

## 1. Install dependencies

```bash
npm install
```

## 2. Create your Supabase project

1. Go to supabase.com/dashboard and create a new project.
2. Once it's provisioned, go to Project Settings -> API.
3. Copy the Project URL and the anon public key.

## 3. Configure environment variables

Open `.env.local` (already present in the project root) and paste in your credentials:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

`SUPABASE_SERVICE_ROLE_KEY` is optional - only needed later for privileged server-side operations. Never expose it to the client.

## 4. Run the database migrations

Install the Supabase CLI if you don't have it:

```bash
npm install -g supabase
```

Link and push the migrations (from the project root):

```bash
supabase login
supabase link --project-ref your-project-ref
supabase db push
```

This runs all 15 files in `supabase/migrations/` in order, creating every table, enum, trigger, RLS policy, storage bucket, and the seeded achievements catalog.

Alternatively, you can paste each file in `supabase/migrations/` (in numeric order, 0001 -> 0015) into the Supabase Dashboard's SQL Editor and run them manually.

## 5. Enable Google OAuth (optional but recommended)

In the Supabase Dashboard: Authentication -> Providers -> Google - enable it and add your Google OAuth client ID/secret. Set the redirect URL to:

```
https://your-project-ref.supabase.co/auth/v1/callback
```

## 6. Regenerate types (optional)

The project ships with hand-authored types in `src/types/database.types.ts` that exactly mirror the SQL migrations. Once your project is live, you can regenerate them directly from Supabase:

```bash
npx supabase gen types typescript --project-id your-project-ref > src/types/database.types.ts
```

## 7. Run the app

```bash
npm run dev
```

Visit http://localhost:3000 - you'll land on `/login`. Until Supabase is configured, the app runs in a graceful "unconfigured" mode (a banner tells you so) so you can still explore the UI.

## 8. Build for production

```bash
npm run build
npm run start
```

## Deploying

Push to GitHub and import the repo in Vercel. Add the same environment variables from `.env.local` in the Vercel project settings.

---

## Project structure

```
src/
  app/
    (app)/            # authenticated shell - sidebar, topbar, all modules
      dashboard/
      college/ ...     # Phase 2+ modules (currently empty states)
    auth/callback/     # OAuth/email code exchange route
    login/             # sign-in page
  components/
    ui/                # design-system primitives (Button, Card, Dialog, ...)
    layout/             # sidebar, topbar, command palette, nav
    dashboard/          # dashboard widgets
    settings/
  lib/
    supabase/          # browser/server/middleware clients
    actions/            # server actions (auth, profile)
    constants/           # nav config, quotes
    utils.ts
  store/                # Zustand stores
  types/database.types.ts
supabase/
  migrations/           # 0001-0013, run in order
```
