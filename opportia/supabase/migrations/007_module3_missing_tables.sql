-- OPPORTIA Module 3: Non-Destructive Migration 007
-- Adds missing normalized tables: eligibility_requirements, opportunity_skills, opportunity_documents, reminders.
-- Safe to run on existing database: uses IF NOT EXISTS and ON CONFLICT DO NOTHING.

-- 1. eligibility_requirements
create table if not exists public.eligibility_requirements (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  field_name text not null,
  operator text not null check (operator in ('eq', 'neq', 'in', 'gte', 'lte', 'contains', 'exists')),
  expected_value jsonb not null,
  is_mandatory boolean not null default true,
  label text not null,
  explanation text,
  created_at timestamptz not null default now(),
  unique (opportunity_id, field_name, operator)
);

create index if not exists idx_elig_req_opp on public.eligibility_requirements(opportunity_id);

-- 2. opportunity_skills
create table if not exists public.opportunity_skills (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  skill_name text not null,
  importance integer not null default 3 check (importance between 1 and 5),
  created_at timestamptz not null default now(),
  unique (opportunity_id, skill_name)
);

create index if not exists idx_opp_skills_opp on public.opportunity_skills(opportunity_id);

-- 3. opportunity_documents
create table if not exists public.opportunity_documents (
  id uuid primary key default gen_random_uuid(),
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  document_type text not null,
  is_mandatory boolean not null default true,
  notes text,
  created_at timestamptz not null default now(),
  unique (opportunity_id, document_type)
);

create index if not exists idx_opp_docs_opp on public.opportunity_documents(opportunity_id);

-- 4. reminders
create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  opportunity_id uuid not null references public.opportunities(id) on delete cascade,
  remind_at timestamptz not null,
  message text not null,
  is_sent boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_reminders_student_time on public.reminders(student_id, remind_at);

-- Enable RLS on all 4 new tables
alter table public.eligibility_requirements enable row level security;
alter table public.opportunity_skills enable row level security;
alter table public.opportunity_documents enable row level security;
alter table public.reminders enable row level security;

-- RLS Policies: Public can read requirements/skills/docs for verified published opportunities
drop policy if exists "Public reads verified eligibility requirements" on public.eligibility_requirements;
create policy "Public reads verified eligibility requirements" on public.eligibility_requirements
  for select using (
    exists (
      select 1 from public.opportunities o
      where o.id = opportunity_id
        and ((o.is_published = true and o.verification_status = 'verified') or public.is_admin(auth.uid()))
    )
  );

drop policy if exists "Admins manage eligibility requirements" on public.eligibility_requirements;
create policy "Admins manage eligibility requirements" on public.eligibility_requirements
  for all using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

drop policy if exists "Public reads verified opportunity skills" on public.opportunity_skills;
create policy "Public reads verified opportunity skills" on public.opportunity_skills
  for select using (
    exists (
      select 1 from public.opportunities o
      where o.id = opportunity_id
        and ((o.is_published = true and o.verification_status = 'verified') or public.is_admin(auth.uid()))
    )
  );

drop policy if exists "Admins manage opportunity skills" on public.opportunity_skills;
create policy "Admins manage opportunity skills" on public.opportunity_skills
  for all using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

drop policy if exists "Public reads verified opportunity documents" on public.opportunity_documents;
create policy "Public reads verified opportunity documents" on public.opportunity_documents
  for select using (
    exists (
      select 1 from public.opportunities o
      where o.id = opportunity_id
        and ((o.is_published = true and o.verification_status = 'verified') or public.is_admin(auth.uid()))
    )
  );

drop policy if exists "Admins manage opportunity documents" on public.opportunity_documents;
create policy "Admins manage opportunity documents" on public.opportunity_documents
  for all using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

drop policy if exists "Students manage own reminders" on public.reminders;
create policy "Students manage own reminders" on public.reminders
  for all using (auth.uid() = student_id) with check (auth.uid() = student_id);

-- Backfill normalized eligibility_requirements from existing opportunities (idempotent)
insert into public.eligibility_requirements (opportunity_id, field_name, operator, expected_value, is_mandatory, label, explanation)
select
  id,
  'education_level',
  'in',
  to_jsonb(eligible_education_levels),
  true,
  'Education Level',
  'Must be enrolled in: ' || array_to_string(eligible_education_levels, ', ')
from public.opportunities
where array_length(eligible_education_levels, 1) > 0
on conflict (opportunity_id, field_name, operator) do nothing;

insert into public.eligibility_requirements (opportunity_id, field_name, operator, expected_value, is_mandatory, label, explanation)
select
  id,
  'min_percentage',
  'gte',
  to_jsonb(min_percentage),
  true,
  'Minimum Academic Score',
  'Requires at least ' || min_percentage::text || '% in qualifying exam'
from public.opportunities
where min_percentage is not null
on conflict (opportunity_id, field_name, operator) do nothing;

insert into public.eligibility_requirements (opportunity_id, field_name, operator, expected_value, is_mandatory, label, explanation)
select
  id,
  'max_income_lpa',
  'lte',
  to_jsonb(max_income_lpa),
  true,
  'Family Income Cap',
  'Annual family income must be <= ₹' || max_income_lpa::text || ' LPA'
from public.opportunities
where max_income_lpa is not null
on conflict (opportunity_id, field_name, operator) do nothing;

-- Backfill opportunity_skills from existing opportunities.required_skills
insert into public.opportunity_skills (opportunity_id, skill_name, importance)
select o.id, s.skill_name, 4
from public.opportunities o
cross join lateral unnest(o.required_skills) as s(skill_name)
where trim(s.skill_name) <> ''
on conflict (opportunity_id, skill_name) do nothing;

-- Backfill opportunity_documents from existing opportunities.required_documents
insert into public.opportunity_documents (opportunity_id, document_type, is_mandatory, notes)
select o.id, d.doc_type, true, 'Required for official application submission'
from public.opportunities o
cross join lateral unnest(o.required_documents) as d(doc_type)
where trim(d.doc_type) <> ''
on conflict (opportunity_id, document_type) do nothing;
