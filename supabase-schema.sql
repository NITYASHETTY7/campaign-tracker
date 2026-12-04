-- Creator Campaign & Deliverable Tracker Schema (Supabase Postgres)

create table if not exists campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  brand text not null,
  budget numeric(12, 2) not null check (budget >= 0),
  created_at timestamptz not null default now()
);

create table if not exists deliverables (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references campaigns(id) on delete cascade,
  creator_handle text not null,
  platform text not null check (platform in ('Instagram', 'YouTube', 'X', 'LinkedIn')),
  status text not null default 'Briefed' check (status in ('Briefed', 'Draft', 'Approved', 'Published')),
  fee numeric(12, 2) not null default 0 check (fee >= 0),
  disclosure_verified boolean not null default false,
  due_date date,
  created_at timestamptz not null default now()
);

create index if not exists idx_deliverables_campaign_id
  on deliverables(campaign_id);

alter table campaigns enable row level security;
alter table deliverables enable row level security;
