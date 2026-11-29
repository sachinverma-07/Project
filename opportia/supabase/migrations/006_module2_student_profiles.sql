-- OPPORTIA Module 2: Safe Incremental Migration for student_profiles & Role Escalation Guard
-- Non-destructive: preserves all existing tables and data from migrations 001-004.

-- Ensure profiles has role & avatar_url columns if not already present
alter table public.profiles add column if not exists role text not null default 'student' check (role in ('student', 'mentor', 'admin'));
alter table public.profiles add column if not exists avatar_url text;

-- Create student_profiles table if it does not exist
create table if not exists public.student_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references public.profiles(id) on delete cascade,
  education_level text,
  institution text,
  course text,
  academic_year integer check (academic_year between 1 and 12),
  graduation_year integer check (graduation_year between 2020 and 2040),
  location text,
  state text,
  career_goal text,
  preferred_categories text[] not null default '{}',
  income_bracket text default 'prefer_not_to_say',
  social_category text default 'prefer_not_to_say',
  gender text default 'prefer_not_to_say',
  date_of_birth date,
  profile_completion integer not null default 0 check (profile_completion between 0 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_student_profiles_user on public.student_profiles(user_id);

-- Reuse or attach updated_at trigger
drop trigger if exists trg_student_profiles_updated_at on public.student_profiles;
create trigger trg_student_profiles_updated_at
  before update on public.student_profiles
  for each row execute function public.set_updated_at();

-- Enable RLS on student_profiles
alter table public.student_profiles enable row level security;

drop policy if exists "Students manage own student_profile" on public.student_profiles;
create policy "Students manage own student_profile" on public.student_profiles
  for all
  using (auth.uid() = user_id or public.is_admin(auth.uid()))
  with check (auth.uid() = user_id);

-- Prevent role escalation on profiles by non-admins
create or replace function public.prevent_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role and not public.is_admin(auth.uid()) then
    raise exception 'Only administrators can change user roles.';
  end if;
  return new;
end;
$$;

drop trigger if exists trg_prevent_role_escalation on public.profiles;
create trigger trg_prevent_role_escalation
  before update on public.profiles
  for each row execute function public.prevent_role_escalation();

-- Extend handle_new_user() to also initialize student_profiles row safely
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    'student'
  )
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, 'student')
  on conflict (user_id) do nothing;

  insert into public.student_profiles (user_id, profile_completion)
  values (new.id, 10)
  on conflict (user_id) do nothing;

  return new;
end;
$$;
