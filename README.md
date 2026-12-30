# Waddle 🐧

[![Android APK](https://img.shields.io/badge/Android%20APK-2EA44F)](https://github.com/SafaSalam/bloom/releases/latest)
![Next.js](https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white)
![Capacitor](https://img.shields.io/badge/Capacitor-119EFF?logo=capacitor&logoColor=white)

> Small steps, little by little, you're becoming who you want to be.

A pastel, mobile-first app for building a habit one day at a time. Pick a program,
and each day hides one small task under a scratch card. Pip the penguin keeps you company.

<p>
  <img src="docs/screenshots/today.jpg" width="240" alt="Today: two scratch cards waiting to be scratched">
  <img src="docs/screenshots/explore.jpg" width="240" alt="Explore: the list of programs">
  <img src="docs/screenshots/progress.jpg" width="240" alt="Progress: tasks done, days in a row and active programs">
</p>

## What it does

- **Programs:** seven to start with, from 7 to 21 days long: Freelance launch, 21 days of reading, Move every day, Mindful mornings, Learn to code basics, Self-care reset and Tiny declutter.
- **Make your own:** pick a length and write a task for each day.
- **Scratch cards:** one task per program per day. A skipped day is fine; the next day has a fresh card.
- **Consistency garden:** grows as you finish tasks, and never shrinks when you miss a day.
- **Evening check-in:** note how you are feeling and look back at past reflections.
- **Daily reminder:** a scheduled notification on Android, or a message in the page while it is open on the web.

## Get it on your phone

* **Android app (APK):** every push to `main` runs the
  *Waddle Android APK* GitHub Action and publishes `Waddle.apk` to the
  **latest** release of this repository. Open the release on your phone,
  download `Waddle.apk`, and allow "Install unknown apps" when asked.
* **Any phone (incl. iPhone):** deploy the `out/` folder to any static host
  (e.g. Vercel), open it in the browser and choose
  *Add to Home Screen*.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static site in out/
```

## Data & accounts

Waddle works in two modes, chosen automatically:

| Mode | When | Where data lives |
|------|------|------------------|
| On this device | no Supabase env vars, or "Just use Waddle on this device" | `localStorage` |
| Cloud sync | `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY` set | Supabase Postgres, per user via RLS |

To enable cloud sync:

1. Create a Supabase project and run `supabase/migrations/0001_bloom_schema.sql`, then `0002_programs.sql`
   in the SQL editor (tables, indexes, Row Level Security policies and a
   profile-on-signup trigger).
2. Create `.env.local` with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   For the APK, add the same two values as GitHub repository secrets.
3. When someone signs in on a device that already has local data, it is
   uploaded to their account automatically.

Tables: `profiles`, `habits`, `habit_completions`, `goals`, `goal_milestones`,
`daily_priorities`, `daily_reflections`, `garden_progress`, `programs`,
`program_enrollments`, `program_checks`. Every table
is protected with `auth.uid() = user_id`.

## Project structure

```
src/
  app/                 pages: Today (home), explore, program, programs/new, progress, garden,
                       checkin, profile
  components/          AppShell, Onboarding, AuthScreen, ProgramCard, ScratchCard,
                       GardenScene, Pip, Toasts
  components/ui        design-system primitives (Button, Sheet, ProgressRing…)
  components/illustrations   hand-made SVG art
  lib/store.tsx        app state + optimistic actions
  lib/persistence.ts   local & Supabase storage adapters (same interface)
  lib/programs.ts      built-in programs, tints and day-by-day logic
  lib/reveals.ts       which cards have been scratched, per day
  lib/stats.ts         scheduling, streaks, weekly rates
  lib/garden.ts        garden growth (high-water mark: never shrinks)
  lib/reminders.ts     reminder model + drivers (Android local notifications,
                       in-browser); add a push driver later via ReminderDriver
supabase/migrations/   database schema + RLS
android/               Capacitor Android project
```
