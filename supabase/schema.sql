create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.municipalities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  latitude numeric not null,
  longitude numeric not null,
  county text
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  status text not null check (status in ('trialing', 'active', 'active_pending_payment_integration', 'cancelled', 'expired')),
  plan text not null default 'yearly',
  price_eur numeric not null default 2.99,
  trial_start timestamptz,
  trial_end timestamptz,
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean default false,
  cancelled_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.apiaries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  name text not null,
  address text not null,
  municipality_id uuid references public.municipalities,
  hive_count integer not null default 1 check (hive_count > 0),
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.hives (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  apiary_id uuid references public.apiaries,
  name text not null,
  municipality_id uuid references public.municipalities not null,
  hive_type text,
  colony_strength text not null check (colony_strength in ('weak', 'medium', 'strong')),
  queen_age text check (queen_age in ('unknown', 'new_this_year', 'one_year', 'two_years_plus')),
  last_inspection_date date,
  last_harvest_date date,
  last_super_added_date date,
  honey_super_count integer default 0 check (honey_super_count >= 0),
  current_flowering_source text,
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.feedback_reports (
  id uuid primary key default gen_random_uuid(),
  municipality_id uuid references public.municipalities not null,
  date date not null,
  reported_flow text not null check (reported_flow in ('good', 'moderate', 'poor', 'not_sure')),
  comment text,
  hive_count integer,
  created_at timestamptz default now()
);

create table if not exists public.feedback_submissions (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  comment text not null,
  page_path text,
  created_at timestamptz default now()
);

alter table public.feedback_submissions enable row level security;

create table if not exists public.beta_signups (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  municipality_id uuid references public.municipalities,
  hive_count integer,
  created_at timestamptz default now()
);
