create table if not exists public.lead_submissions (
  id uuid primary key default gen_random_uuid(),
  form_type text not null check (form_type in ('access_request', 'buyer_inquiry')),
  full_name text not null check (char_length(full_name) between 1 and 120),
  company text not null check (char_length(company) between 1 and 160),
  work_email text not null check (char_length(work_email) between 3 and 254),
  country_or_destination text not null check (char_length(country_or_destination) between 1 and 160),
  visitor_type text check (visitor_type in ('buyer', 'grower', 'careers')),
  requirements text check (requirements is null or char_length(requirements) <= 2000),
  products text[] not null default '{}',
  consent_version text not null,
  consented_at timestamptz not null,
  created_at timestamptz not null default now(),
  constraint lead_form_fields_match check (
    (form_type = 'access_request'
      and visitor_type is not null
      and requirements is null
      and cardinality(products) = 0)
    or
    (form_type = 'buyer_inquiry'
      and visitor_type is null)
  )
);

alter table public.lead_submissions enable row level security;
alter table public.lead_submissions force row level security;
revoke all on table public.lead_submissions from public, anon, authenticated, service_role;
grant insert on table public.lead_submissions to service_role;
create index if not exists lead_submissions_created_at_idx on public.lead_submissions (created_at);
