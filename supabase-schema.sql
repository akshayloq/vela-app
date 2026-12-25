-- ============================================================================
-- Vela Studio — Ready-to-Run Supabase Postgres Schema
-- Paste this into Supabase Dashboard -> SQL Editor when upgrading from local
-- demo storage to real multi-user cloud authentication & database sync.
-- ============================================================================

create table if not exists public.studios (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  studio_name text not null default 'Vela Studio',
  tagline text default 'Client Portal',
  accent_color text default '#f5b971',
  logo_url text,
  currency text default 'USD',
  tax_rate numeric(5,2) default 0,
  payment_link text,
  upi_id text,
  business_address text,
  plan text default 'starter' check (plan in ('starter', 'pro', 'agency')),
  created_at timestamptz default now()
);

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  studio_id uuid not null references public.studios(id) on delete cascade,
  portal_slug text unique not null default encode(gen_random_bytes(6), 'hex'),
  name text not null,
  company text not null,
  email text not null,
  phone text,
  created_at timestamptz default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  studio_id uuid not null references public.studios(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  title text not null,
  category text default 'Design',
  status text default 'Active' check (status in ('Active', 'In Review', 'Completed', 'On Hold')),
  due_date date,
  budget_usd numeric(12,2) default 0,
  description text,
  created_at timestamptz default now()
);

create table if not exists public.milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  done boolean default false,
  sort_order int default 0
);

create table if not exists public.deliverables (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  version text default 'v1.0',
  file_type text,
  file_url text,
  status text default 'Pending Review' check (status in ('Pending Review', 'Changes Requested', 'Approved')),
  note text,
  updated_at timestamptz default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  author text not null check (author in ('freelancer', 'client')),
  sender_name text not null,
  body text not null,
  created_at timestamptz default now()
);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  studio_id uuid not null references public.studios(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  invoice_number text not null,
  issue_date date default current_date,
  due_date date not null,
  subtotal_usd numeric(12,2) not null,
  tax_rate numeric(5,2) default 0,
  status text default 'Pending' check (status in ('Paid', 'Pending', 'Overdue')),
  items jsonb not null default '[]'::jsonb,
  created_at timestamptz default now()
);

-- Enable Row Level Security (RLS) so each freelancer sees only their own studio
alter table public.studios enable row level security;
alter table public.clients enable row level security;
alter table public.projects enable row level security;
alter table public.milestones enable row level security;
alter table public.deliverables enable row level security;
alter table public.messages enable row level security;
alter table public.invoices enable row level security;

create policy "Owners manage their studio"
  on public.studios for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

-- Tip: After adding these tables, paste your Supabase Project URL & anon key
-- inside Vela Studio -> Settings -> Cloud Backend to connect live auth & sync.
