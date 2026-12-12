-- Bloom programs: day-by-day activities with exactly one task per day.
-- Built-in programs live in the app; only custom ones are stored here.

alter table public.profiles add column if not exists daily_reminder_time text;

create table if not exists public.programs (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 80),
  description text not null default '',
  icon text not null default 'sparkles',
  tint text not null default 'lilac',
  tasks jsonb not null default '[]'::jsonb check (jsonb_typeof(tasks) = 'array' and jsonb_array_length(tasks) between 1 and 100),
  created_at timestamptz not null default now()
);

create table if not exists public.program_enrollments (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  program_id text not null,            -- "lib:<key>" for built-in, or a programs.id
  start_date date not null,
  status text not null default 'active' check (status in ('active', 'left')),
  created_at timestamptz not null default now()
);

create table if not exists public.program_checks (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  enrollment_id uuid not null references public.program_enrollments (id) on delete cascade,
  day integer not null check (day >= 1),
  date date not null,
  created_at timestamptz not null default now(),
  unique (enrollment_id, day)
);

create index if not exists program_enrollments_user_idx on public.program_enrollments (user_id);
create index if not exists program_checks_enrollment_idx on public.program_checks (enrollment_id);

alter table public.programs enable row level security;
alter table public.program_enrollments enable row level security;
alter table public.program_checks enable row level security;

do $$
declare t text;
begin
  foreach t in array array['programs','program_enrollments','program_checks']
  loop
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format(
      'create policy "own rows" on public.%I for all
         using ((select auth.uid()) = user_id)
         with check ((select auth.uid()) = user_id)', t);
  end loop;
end $$;
