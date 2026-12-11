-- Bloom: habits & personal growth
-- Every table is owned by a user and protected by Row Level Security,
-- so each person can only ever read or write their own rows.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  focus_areas text[] not null default '{}',
  main_goal text not null default '',
  onboarded boolean not null default false,
  reminders_enabled boolean not null default true,
  garden_enabled boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.goals (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  description text,
  category text not null default 'personal',
  emoji text not null default '🌱',
  target_date date,
  reminder_time text,
  reminder_on boolean not null default false,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.habits (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  category text not null default 'personal',
  custom_category text,
  description text,
  icon text not null default 'sparkles',
  frequency jsonb not null default '{"type":"daily"}',
  start_date date not null default current_date,
  reminder_time text,
  reminder_on boolean not null default false,
  min_version text,
  full_version text,
  goal_id uuid references public.goals (id) on delete set null,
  paused boolean not null default false,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.habit_completions (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  habit_id uuid not null references public.habits (id) on delete cascade,
  date date not null,
  level text not null default 'full' check (level in ('min', 'full')),
  created_at timestamptz not null default now(),
  unique (habit_id, date)
);

create table if not exists public.goal_milestones (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  goal_id uuid not null references public.goals (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 140),
  kind text not null default 'milestone' check (kind in ('milestone', 'task')),
  done boolean not null default false,
  done_at timestamptz,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.daily_priorities (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date date not null,
  title text not null check (char_length(title) between 1 and 140),
  done boolean not null default false,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.daily_reflections (
  id uuid primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date date not null,
  mood smallint not null check (mood between 1 and 5),
  day text not null default '',
  accomplished text not null default '',
  better text not null default '',
  grateful text not null default '',
  created_at timestamptz not null default now(),
  unique (user_id, date)
);

create table if not exists public.garden_progress (
  id uuid primary key references auth.users (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  flowers integer not null default 0,
  plants integer not null default 0,
  decorations text[] not null default '{}',
  seen text[] not null default '{}',
  updated_at timestamptz not null default now()
);

create index if not exists habits_user_idx on public.habits (user_id);
create index if not exists completions_user_date_idx on public.habit_completions (user_id, date);
create index if not exists goals_user_idx on public.goals (user_id);
create index if not exists milestones_goal_idx on public.goal_milestones (goal_id);
create index if not exists priorities_user_date_idx on public.daily_priorities (user_id, date);
create index if not exists reflections_user_date_idx on public.daily_reflections (user_id, date);

-- Row Level Security --------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.goals enable row level security;
alter table public.habits enable row level security;
alter table public.habit_completions enable row level security;
alter table public.goal_milestones enable row level security;
alter table public.daily_priorities enable row level security;
alter table public.daily_reflections enable row level security;
alter table public.garden_progress enable row level security;

drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles
  for all using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

do $$
declare t text;
begin
  foreach t in array array['goals','habits','habit_completions','goal_milestones',
                           'daily_priorities','daily_reflections','garden_progress']
  loop
    execute format('drop policy if exists "own rows" on public.%I', t);
    execute format(
      'create policy "own rows" on public.%I for all
         using ((select auth.uid()) = user_id)
         with check ((select auth.uid()) = user_id)', t);
  end loop;
end $$;

-- Create a profile automatically when someone signs up ----------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
