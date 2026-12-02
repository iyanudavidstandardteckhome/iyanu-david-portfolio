create table if not exists public.portfolio_contact_submissions (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 1 and 120),
  email text not null check (char_length(email) between 3 and 254),
  service_interest text not null check (service_interest in ('website-design', 'ecommerce', 'portfolio', 'other')),
  project_summary text not null check (char_length(project_summary) between 10 and 2000),
  consent_version text not null,
  consented_at timestamptz not null,
  created_at timestamptz not null default now()
);

alter table public.portfolio_contact_submissions enable row level security;
alter table public.portfolio_contact_submissions force row level security;
revoke all on table public.portfolio_contact_submissions from public, anon, authenticated, service_role;
grant insert on table public.portfolio_contact_submissions to service_role;
create index if not exists portfolio_contact_submissions_created_at_idx
  on public.portfolio_contact_submissions (created_at);
