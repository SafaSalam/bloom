# Waddle 🐧

[![Android APK](https://img.shields.io/badge/Android%20APK-2EA44F)](https://github.com/SafaSalam/bloom/releases/latest)
![Next.js](https://img.shields.io/badge/Next.js-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?logo=supabase&logoColor=white)
![Capacitor](https://img.shields.io/badge/Capacitor-119EFF?logo=capacitor&logoColor=white)

> Small steps, little by little, you're becoming who you want to be.

A cute, pastel, mobile-first habit & personal growth companion: daily habits with
"tiny" minimum versions, up to three daily priorities, goals with milestones and
small next steps, an evening check-in, gentle progress stats and a consistency
garden that only ever grows.

**Stack:** Next.js 15 (static export) · React 19 · TypeScript · Tailwind CSS 4 ·
Framer Motion · Lucide · Supabase (Auth + Postgres + RLS) · Capacitor (Android).

## Get it on your phone

* **Android app (APK):** every push to `main` runs the
  *Bloom Android APK* GitHub Action and publishes `Waddle.apk` to the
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
2. Copy `.env.example` to `.env.local` and fill in the URL and anon key.
   For the APK, add the same two values as GitHub repository secrets.
3. When someone signs in on a device that already has local data, it is
   uploaded to their account automatically.

Tables: `profiles`, `habits`, `habit_completions`, `goals`, `goal_milestones`,
`daily_priorities`, `daily_reflections`, `garden_progress`. Every table
is protected with `auth.uid() = user_id`.

## Project structure

```
src/
  app/                 pages: home, habits, goals, progress, garden, checkin, profile
  components/          AppShell, Onboarding, AuthScreen, HabitCard/Form/Detail,
                       GoalForm/Detail, Priorities, MonthCalendar, GardenScene
  components/ui        design-system primitives (Button, Sheet, ProgressRing…)
  components/illustrations   hand-made SVG art (Bloomie, flowers, plants…)
  lib/store.tsx        app state + optimistic actions
  lib/persistence.ts   local & Supabase storage adapters (same interface)
  lib/stats.ts         scheduling, streaks, weekly rates
  lib/garden.ts        garden growth (high-water mark: never shrinks)
  lib/reminders.ts     reminder model + drivers (Android local notifications,
                       in-browser); add a push driver later via ReminderDriver
supabase/migrations/   database schema + RLS
android/               Capacitor Android project
```
