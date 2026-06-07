-- ARISE Backend — Initial Schema
-- Run in Supabase SQL Editor or via supabase db push

-- ---------------------------------------------------------------------------
-- Profiles (extends auth.users)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  name text,
  avatar_url text,
  weight_kg numeric(6, 2) not null,
  height_cm numeric(6, 2) not null,
  age integer not null check (age > 0 and age < 150),
  sex text not null check (sex in ('male', 'female')),
  activity_level text not null check (
    activity_level in ('sedentary', 'lightly_active', 'moderately_active', 'very_active')
  ),
  goal text not null check (goal in ('lose_fat', 'build_muscle', 'maintain')),
  unit_preference text not null default 'metric' check (unit_preference in ('metric', 'imperial')),
  timezone text not null default 'UTC',
  daily_calorie_target integer not null check (daily_calorie_target > 0),
  protein_target_g integer not null check (protein_target_g >= 0),
  carb_target_g integer not null check (carb_target_g >= 0),
  fat_target_g integer not null check (fat_target_g >= 0),
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Workout plans (one per day of week per user)
-- day_of_week: 0 = Sunday, 6 = Saturday
-- ---------------------------------------------------------------------------
create table public.workout_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  day_of_week smallint not null check (day_of_week between 0 and 6),
  plan_name text not null,
  is_rest_day boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, day_of_week)
);

create index workout_plans_user_id_idx on public.workout_plans(user_id);

-- ---------------------------------------------------------------------------
-- Exercises
-- ---------------------------------------------------------------------------
create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  workout_plan_id uuid not null references public.workout_plans(id) on delete cascade,
  exercise_name text not null,
  sets integer not null default 3 check (sets > 0),
  reps integer not null default 10 check (reps > 0),
  weight_kg numeric(6, 2),
  order_index integer not null default 0,
  created_at timestamptz not null default now()
);

create index exercises_workout_plan_id_idx on public.exercises(workout_plan_id);

-- ---------------------------------------------------------------------------
-- Workout logs
-- exercises_done: [{ exercise_id, exercise_name, sets_completed, reps_completed, weight_kg[] }]
-- ---------------------------------------------------------------------------
create table public.workout_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  workout_plan_id uuid references public.workout_plans(id) on delete set null,
  date date not null,
  completed boolean not null default false,
  exercises_done jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index workout_logs_user_date_idx on public.workout_logs(user_id, date desc);

-- ---------------------------------------------------------------------------
-- Meals
-- ---------------------------------------------------------------------------
create table public.meals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  date date not null,
  meal_name text not null,
  calories numeric(8, 2) not null check (calories >= 0),
  protein_g numeric(8, 2) not null check (protein_g >= 0),
  carb_g numeric(8, 2) not null check (carb_g >= 0),
  fat_g numeric(8, 2) not null check (fat_g >= 0),
  logged_via text not null check (logged_via in ('text', 'image')),
  image_url text,
  created_at timestamptz not null default now()
);

create index meals_user_date_idx on public.meals(user_id, date desc);

-- ---------------------------------------------------------------------------
-- Journal entries (one per user per day)
-- ---------------------------------------------------------------------------
create table public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  date date not null,
  content text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, date)
);

create index journal_entries_user_date_idx on public.journal_entries(user_id, date desc);

-- ---------------------------------------------------------------------------
-- Streaks (one row per user)
-- milestones: [{ days: 7, earned_at: "2026-01-01" }, ...]
-- ---------------------------------------------------------------------------
create table public.streaks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade unique,
  current_streak integer not null default 0 check (current_streak >= 0),
  longest_streak integer not null default 0 check (longest_streak >= 0),
  last_active_date date,
  milestones jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Streak events (heatmap data — one row per active day)
-- activity_types: ['meal', 'workout', 'journal']
-- ---------------------------------------------------------------------------
create table public.streak_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  date date not null,
  activity_types text[] not null default '{}',
  created_at timestamptz not null default now(),
  unique (user_id, date)
);

create index streak_events_user_date_idx on public.streak_events(user_id, date desc);

-- ---------------------------------------------------------------------------
-- Meal estimation rate limiting (image API calls per day)
-- ---------------------------------------------------------------------------
create table public.meal_estimation_usage (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  date date not null,
  count integer not null default 0 check (count >= 0),
  unique (user_id, date)
);

-- ---------------------------------------------------------------------------
-- Updated-at trigger
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger workout_plans_updated_at
  before update on public.workout_plans
  for each row execute function public.set_updated_at();

create trigger journal_entries_updated_at
  before update on public.journal_entries
  for each row execute function public.set_updated_at();

create trigger streaks_updated_at
  before update on public.streaks
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.workout_plans enable row level security;
alter table public.exercises enable row level security;
alter table public.workout_logs enable row level security;
alter table public.meals enable row level security;
alter table public.journal_entries enable row level security;
alter table public.streaks enable row level security;
alter table public.streak_events enable row level security;
alter table public.meal_estimation_usage enable row level security;

-- Profiles
create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- Workout plans
create policy "Users can manage own workout plans"
  on public.workout_plans for all using (auth.uid() = user_id);

-- Exercises (via workout plan ownership)
create policy "Users can manage own exercises"
  on public.exercises for all using (
    exists (
      select 1 from public.workout_plans wp
      where wp.id = workout_plan_id and wp.user_id = auth.uid()
    )
  );

-- Workout logs
create policy "Users can manage own workout logs"
  on public.workout_logs for all using (auth.uid() = user_id);

-- Meals
create policy "Users can manage own meals"
  on public.meals for all using (auth.uid() = user_id);

-- Journal
create policy "Users can manage own journal entries"
  on public.journal_entries for all using (auth.uid() = user_id);

-- Streaks
create policy "Users can view own streaks"
  on public.streaks for select using (auth.uid() = user_id);
create policy "Users can insert own streaks"
  on public.streaks for insert with check (auth.uid() = user_id);
create policy "Users can update own streaks"
  on public.streaks for update using (auth.uid() = user_id);

-- Streak events
create policy "Users can view own streak events"
  on public.streak_events for select using (auth.uid() = user_id);
create policy "Users can insert own streak events"
  on public.streak_events for insert with check (auth.uid() = user_id);
create policy "Users can update own streak events"
  on public.streak_events for update using (auth.uid() = user_id);

-- Meal estimation usage
create policy "Users can manage own estimation usage"
  on public.meal_estimation_usage for all using (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Storage bucket for meal images (run separately in Storage settings or):
-- insert into storage.buckets (id, name, public) values ('meal-images', 'meal-images', true);
-- create policy "Users can upload own meal images" on storage.objects for insert
--   with check (bucket_id = 'meal-images' and auth.uid()::text = (storage.foldername(name))[1]);
-- create policy "Anyone can view meal images" on storage.objects for select
--   using (bucket_id = 'meal-images');
