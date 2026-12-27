-- ============================================================================
-- Vela Studio — Production Supabase Schema (Hardened RLS + Public Portals)
-- Follows Supabase Postgres Best Practices:
--   - Explicit TO authenticated / TO anon clauses (no deprecated auth.role())
--   - (select auth.uid()) initplan caching inside RLS policies
--   - Explicit USING + WITH CHECK on all UPDATE/ALL policies
--   - Storage upsert policies (SELECT + INSERT + UPDATE + DELETE)
--   - REVOKE EXECUTE FROM PUBLIC on SECURITY DEFINER functions
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Core Tables
create table if not exists public.studios (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid unique not null references auth.users(id) on delete cascade,
  studio_name text not null default 'Vela Workshop',
  tagline text not null default 'Client Portal',
  accent_hex text not null default '#f5b971',
  logo_url text not null default '',
  business_address text not null default '',
  currency text not null default 'INR',
  tax_rate numeric(5,2) not null default 0 check (tax_rate >= 0 and tax_rate <= 50),
  upi_id text not null default '',
  payment_link text not null default '',
  plan text not null default 'starter' check (plan in ('starter', 'pro', 'agency')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  studio_id uuid not null references public.studios(id) on delete cascade,
  portal_slug text unique not null default left(replace(gen_random_uuid()::text, '-', ''), 16),
  name text not null,
  company text not null,
  email text not null,
  phone text not null default '',
  color text not null default 'amber',
  joined date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  studio_id uuid not null references public.studios(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  title text not null,
  category text not null default 'Design',
  status text not null default 'Active' check (status in ('Active', 'In Review', 'Completed', 'On Hold')),
  due_date date,
  budget_usd numeric(12,2) not null default 0,
  description text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  done boolean not null default false,
  sort_order int not null default 0
);

create table if not exists public.deliverables (
  id uuid primary key default gen_random_uuid(),
  studio_id uuid not null references public.studios(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  version text not null default 'v1.0',
  file_type text not null default 'Preview',
  accent text not null default 'amber',
  preview_url text not null default '',
  external_url text not null default '',
  status text not null default 'Pending Review' check (status in ('Pending Review', 'Changes Requested', 'Approved')),
  note text not null default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  author text not null check (author in ('freelancer', 'client')),
  sender_name text not null,
  body text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.invoices (
  id uuid primary key default gen_random_uuid(),
  studio_id uuid not null references public.studios(id) on delete cascade,
  client_id uuid not null references public.clients(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  number text not null,
  issue_date date not null default current_date,
  due_date date not null,
  amount_usd numeric(12,2) not null default 0,
  status text not null default 'Pending' check (status in ('Paid', 'Pending', 'Overdue')),
  items jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  studio_id uuid not null references public.studios(id) on delete cascade,
  text text not null,
  tone text not null default 'amber',
  created_at timestamptz not null default now()
);

-- Indexes for FK lookups & RLS join performance
create index if not exists idx_studios_owner on public.studios(owner_id);
create index if not exists idx_clients_studio on public.clients(studio_id);
create index if not exists idx_clients_slug on public.clients(portal_slug);
create index if not exists idx_projects_studio on public.projects(studio_id);
create index if not exists idx_projects_client on public.projects(client_id);
create index if not exists idx_milestones_project on public.milestones(project_id);
create index if not exists idx_deliverables_studio on public.deliverables(studio_id);
create index if not exists idx_deliverables_project on public.deliverables(project_id);
create index if not exists idx_messages_project on public.messages(project_id);
create index if not exists idx_invoices_studio on public.invoices(studio_id);
create index if not exists idx_invoices_client on public.invoices(client_id);
create index if not exists idx_invoices_project on public.invoices(project_id);
create index if not exists idx_activity_studio on public.activity_logs(studio_id, created_at desc);

-- Explicit Data API privileges (defense in depth alongside RLS)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on
  public.studios,
  public.clients,
  public.projects,
  public.milestones,
  public.deliverables,
  public.messages,
  public.invoices,
  public.activity_logs
to authenticated;

-- 2. Private ownership helper (checks auth.uid() explicitly; not callable by anon)
create or replace function public.is_studio_owner(target_studio_id uuid)
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select exists (
    select 1 from public.studios s
    where s.id = target_studio_id
      and s.owner_id = (select auth.uid())
  );
$$;

revoke execute on function public.is_studio_owner(uuid) from public, anon;
grant execute on function public.is_studio_owner(uuid) to authenticated;

-- 3. Strict Row Level Security (RLS) on every exposed table
alter table public.studios enable row level security;
alter table public.clients enable row level security;
alter table public.projects enable row level security;
alter table public.milestones enable row level security;
alter table public.deliverables enable row level security;
alter table public.messages enable row level security;
alter table public.invoices enable row level security;
alter table public.activity_logs enable row level security;

drop policy if exists "Owners manage studio" on public.studios;
create policy "Owners manage studio" on public.studios
  for all to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

drop policy if exists "Owners manage clients" on public.clients;
create policy "Owners manage clients" on public.clients
  for all to authenticated
  using (public.is_studio_owner(studio_id))
  with check (public.is_studio_owner(studio_id));

drop policy if exists "Owners manage projects" on public.projects;
create policy "Owners manage projects" on public.projects
  for all to authenticated
  using (public.is_studio_owner(studio_id))
  with check (public.is_studio_owner(studio_id));

drop policy if exists "Owners manage milestones" on public.milestones;
create policy "Owners manage milestones" on public.milestones
  for all to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and public.is_studio_owner(p.studio_id)
    )
  )
  with check (
    exists (
      select 1 from public.projects p
      where p.id = project_id and public.is_studio_owner(p.studio_id)
    )
  );

drop policy if exists "Owners manage deliverables" on public.deliverables;
create policy "Owners manage deliverables" on public.deliverables
  for all to authenticated
  using (public.is_studio_owner(studio_id))
  with check (public.is_studio_owner(studio_id));

drop policy if exists "Owners manage messages" on public.messages;
create policy "Owners manage messages" on public.messages
  for all to authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and public.is_studio_owner(p.studio_id)
    )
  )
  with check (
    exists (
      select 1 from public.projects p
      where p.id = project_id and public.is_studio_owner(p.studio_id)
    )
  );

drop policy if exists "Owners manage invoices" on public.invoices;
create policy "Owners manage invoices" on public.invoices
  for all to authenticated
  using (public.is_studio_owner(studio_id))
  with check (public.is_studio_owner(studio_id));

drop policy if exists "Owners manage activity" on public.activity_logs;
create policy "Owners manage activity" on public.activity_logs
  for all to authenticated
  using (public.is_studio_owner(studio_id))
  with check (public.is_studio_owner(studio_id));

-- 4. Public Client Portal RPCs (capability-based access via unguessable portal_slug)
-- Clients open ?portal=<slug> with NO login and can only touch their own row.
create or replace function public.get_public_portal(p_slug text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_client public.clients%rowtype;
  v_studio public.studios%rowtype;
begin
  if p_slug is null or length(p_slug) < 12 then
    return null;
  end if;
  select * into v_client from public.clients where portal_slug = p_slug limit 1;
  if not found then
    return null;
  end if;
  select * into v_studio from public.studios where id = v_client.studio_id limit 1;

  return jsonb_build_object(
    'settings', jsonb_build_object(
      'studioName', v_studio.studio_name,
      'tagline', v_studio.tagline,
      'accentHex', v_studio.accent_hex,
      'logoDataUrl', v_studio.logo_url,
      'businessAddress', v_studio.business_address,
      'taxRate', v_studio.tax_rate,
      'upiId', v_studio.upi_id,
      'paymentLink', v_studio.payment_link,
      'plan', v_studio.plan
    ),
    'currency', v_studio.currency,
    'client', jsonb_build_object(
      'id', v_client.id,
      'portalSlug', v_client.portal_slug,
      'name', v_client.name,
      'company', v_client.company,
      'email', v_client.email,
      'phone', v_client.phone,
      'color', v_client.color
    ),
    'projects', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', p.id,
        'clientId', p.client_id,
        'title', p.title,
        'category', p.category,
        'status', p.status,
        'dueDate', p.due_date,
        'budgetUsd', p.budget_usd,
        'description', p.description,
        'milestones', coalesce((
          select jsonb_agg(jsonb_build_object('id', m.id, 'title', m.title, 'done', m.done) order by m.sort_order, m.id)
          from public.milestones m where m.project_id = p.id
        ), '[]'::jsonb),
        'messages', coalesce((
          select jsonb_agg(jsonb_build_object('id', msg.id, 'author', msg.author, 'sender', msg.sender_name, 'text', msg.body, 'time', to_char(msg.created_at, 'Mon DD HH24:MI')) order by msg.created_at asc)
          from public.messages msg where msg.project_id = p.id
        ), '[]'::jsonb)
      ) order by p.created_at desc)
      from public.projects p where p.client_id = v_client.id
    ), '[]'::jsonb),
    'deliverables', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', d.id,
        'projectId', d.project_id,
        'title', d.title,
        'version', d.version,
        'type', d.file_type,
        'accent', d.accent,
        'previewUrl', d.preview_url,
        'externalUrl', d.external_url,
        'status', d.status,
        'note', d.note,
        'updatedAt', to_char(d.updated_at, 'Mon DD HH24:MI')
      ) order by d.updated_at desc)
      from public.deliverables d
      join public.projects p on p.id = d.project_id
      where p.client_id = v_client.id
    ), '[]'::jsonb),
    'invoices', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', i.id,
        'number', i.number,
        'clientId', i.client_id,
        'projectId', i.project_id,
        'issueDate', i.issue_date,
        'dueDate', i.due_date,
        'amountUsd', i.amount_usd,
        'status', i.status,
        'items', i.items
      ) order by i.created_at desc)
      from public.invoices i where i.client_id = v_client.id
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.public_review_deliverable(p_slug text, p_deliverable_id uuid, p_status text, p_note text default null)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_client public.clients%rowtype;
  v_del_title text;
begin
  if p_slug is null or length(p_slug) < 12 then return false; end if;
  if p_status not in ('Approved', 'Changes Requested') then return false; end if;
  select * into v_client from public.clients where portal_slug = p_slug limit 1;
  if not found then return false; end if;

  update public.deliverables d
  set status = p_status,
      note = coalesce(nullif(left(trim(coalesce(p_note, '')), 1500), ''), d.note),
      updated_at = now()
  from public.projects p
  where d.id = p_deliverable_id and d.project_id = p.id and p.client_id = v_client.id
  returning d.title into v_del_title;

  if v_del_title is null then return false; end if;

  insert into public.activity_logs (studio_id, text, tone)
  values (v_client.studio_id, v_client.name || ' marked "' || v_del_title || '" as ' || p_status,
    case when p_status = 'Approved' then 'success' else 'danger' end);
  return true;
end;
$$;

create or replace function public.public_post_message(p_slug text, p_project_id uuid, p_body text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_client public.clients%rowtype;
  v_project_title text;
begin
  if p_slug is null or length(p_slug) < 12 then return false; end if;
  if length(trim(coalesce(p_body, ''))) = 0 then return false; end if;
  select * into v_client from public.clients where portal_slug = p_slug limit 1;
  if not found then return false; end if;

  select title into v_project_title from public.projects
  where id = p_project_id and client_id = v_client.id limit 1;
  if v_project_title is null then return false; end if;

  insert into public.messages (project_id, author, sender_name, body)
  values (p_project_id, 'client', v_client.name, left(trim(p_body), 2000));

  insert into public.activity_logs (studio_id, text, tone)
  values (v_client.studio_id, v_client.name || ' commented on ' || v_project_title, 'amber');
  return true;
end;
$$;

revoke execute on function public.get_public_portal(text) from public;
revoke execute on function public.public_review_deliverable(text, uuid, text, text) from public;
revoke execute on function public.public_post_message(text, uuid, text) from public;

grant execute on function public.get_public_portal(text) to anon, authenticated;
grant execute on function public.public_review_deliverable(text, uuid, text, text) to anon, authenticated;
grant execute on function public.public_post_message(text, uuid, text) to anon, authenticated;

-- 5. Storage Bucket for real logos & deliverable previews
-- Public bucket serves public URLs directly without exposing directory listing.
-- Upload/update/delete/list are strictly scoped to the signed-in owner's folder (`auth.uid()/*`).
insert into storage.buckets (id, name, public)
values ('vela-assets', 'vela-assets', true)
on conflict (id) do nothing;

drop policy if exists "Public read vela-assets" on storage.objects;
drop policy if exists "Authenticated upload vela-assets" on storage.objects;
drop policy if exists "Owners update vela-assets" on storage.objects;
drop policy if exists "Owners delete vela-assets" on storage.objects;
drop policy if exists "Owners read vela-assets" on storage.objects;

create policy "Owners read vela-assets" on storage.objects
  for select to authenticated
  using (bucket_id = 'vela-assets' and owner_id = (select auth.uid()::text));

create policy "Authenticated upload vela-assets" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'vela-assets'
    and (storage.foldername(name))[1] = (select auth.jwt()->>'sub')
  );

create policy "Owners update vela-assets" on storage.objects
  for update to authenticated
  using (bucket_id = 'vela-assets' and owner_id = (select auth.uid()::text))
  with check (
    bucket_id = 'vela-assets'
    and owner_id = (select auth.uid()::text)
    and (storage.foldername(name))[1] = (select auth.jwt()->>'sub')
  );

create policy "Owners delete vela-assets" on storage.objects
  for delete to authenticated
  using (bucket_id = 'vela-assets' and owner_id = (select auth.uid()::text));

-- 5b. Subscriptions & Payment Events (Server-verified Razorpay checkout)
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  studio_id uuid not null references public.studios(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  plan text not null check (plan in ('starter', 'pro', 'agency')),
  billing_cycle text not null default 'monthly' check (billing_cycle in ('monthly', 'yearly')),
  currency text not null default 'INR' check (currency in ('INR', 'USD')),
  amount_minor int not null default 0,
  status text not null default 'pending' check (status in ('pending', 'active', 'cancelled', 'past_due')),
  razorpay_order_id text unique,
  razorpay_payment_id text unique,
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.payment_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null default 'razorpay',
  event_key text unique not null,
  owner_id uuid references auth.users(id) on delete set null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_subscriptions_studio on public.subscriptions(studio_id);
create index if not exists idx_subscriptions_owner on public.subscriptions(owner_id);
create index if not exists idx_subscriptions_order on public.subscriptions(razorpay_order_id);

alter table public.subscriptions enable row level security;
alter table public.payment_events enable row level security;

grant select on public.subscriptions to authenticated;
revoke insert, update, delete on public.subscriptions from anon, authenticated;
revoke all on public.payment_events from anon, authenticated;

drop policy if exists "Owners read own subscriptions" on public.subscriptions;
create policy "Owners read own subscriptions" on public.subscriptions
  for select to authenticated
  using ((select auth.uid()) = owner_id);

-- 6. Marketplace v3.0 Tables, Functions & Triggers
alter table public.studios alter column currency set default 'INR';

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'freelancer' check (role in ('freelancer', 'client', 'admin')),
  full_name text not null default 'User',
  email text not null default '',
  avatar_url text not null default '',
  headline text not null default 'Independent Designer & Developer',
  bio text not null default '',
  skills text[] not null default '{}',
  experience_years int not null default 1 check (experience_years >= 0 and experience_years <= 60),
  hourly_rate_inr numeric(10,2) not null default 1200,
  company_name text not null default '',
  company_website text not null default '',
  verified_badge boolean not null default false,
  privacy_public_profile boolean not null default true,
  is_blocked boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.is_platform_admin()
returns boolean
language sql
security definer
set search_path = ''
stable
as $$
  select (
    lower(coalesce((select auth.jwt()->>'email'), '')) = 'akshay80775@gmail.com'
    or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.role = 'admin'
    )
  );
$$;

revoke execute on function public.is_platform_admin() from public, anon;
grant execute on function public.is_platform_admin() to authenticated;

create or replace function public.protect_studio_plan()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.plan is distinct from old.plan
     and not public.is_platform_admin()
     and coalesce(current_setting('request.jwt.claim.role', true), '') in ('anon', 'authenticated') then
    raise exception 'Plan changes must go through verified checkout.';
  end if;
  return new;
end;
$$;

revoke execute on function public.protect_studio_plan() from public, anon, authenticated;
drop trigger if exists trg_protect_studio_plan on public.studios;
create trigger trg_protect_studio_plan
  before update on public.studios
  for each row
  execute function public.protect_studio_plan();

create or replace function public.protect_profile_admin_fields()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_platform_admin() then
    if tg_op = 'INSERT' then
      new.verified_badge := false;
      new.is_blocked := false;
      if new.role = 'admin' then new.role := 'freelancer'; end if;
    else
      new.verified_badge := coalesce(old.verified_badge, false);
      new.is_blocked := coalesce(old.is_blocked, false);
      if new.role = 'admin' then new.role := coalesce(old.role, 'freelancer'); end if;
    end if;
  end if;
  return new;
end;
$$;

revoke execute on function public.protect_profile_admin_fields() from public, anon, authenticated;

drop trigger if exists trg_protect_profile_admin_fields on public.profiles;
create trigger trg_protect_profile_admin_fields
  before insert or update on public.profiles
  for each row execute function public.protect_profile_admin_fields();

create table if not exists public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  category text not null default 'Design',
  image_url text not null default '',
  project_url text not null default '',
  summary text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references auth.users(id) on delete cascade,
  client_name text not null default 'Client',
  company_name text not null default 'Independent Client',
  title text not null,
  description text not null default '',
  category text not null default 'Design',
  experience_level text not null default 'Intermediate' check (experience_level in ('Beginner', 'Intermediate', 'Expert')),
  pricing_type text not null default 'fixed' check (pricing_type in ('fixed', 'hourly')),
  budget_inr numeric(12,2) not null default 15000,
  deadline date,
  skills_required text[] not null default '{}',
  status text not null default 'Open' check (status in ('Open', 'In Progress', 'Completed', 'Closed')),
  created_at timestamptz not null default now()
);

create table if not exists public.saved_jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, job_id)
);

create table if not exists public.proposals (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  freelancer_id uuid not null references auth.users(id) on delete cascade,
  freelancer_name text not null default 'Freelancer',
  cover_letter text not null default '',
  bid_inr numeric(12,2) not null default 0,
  delivery_days int not null default 7,
  terms_notes text not null default '',
  status text not null default 'Submitted' check (status in ('Submitted', 'Shortlisted', 'Negotiating', 'Accepted', 'Rejected', 'Withdrawn')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  freelancer_id uuid not null references auth.users(id) on delete cascade,
  freelancer_name text not null default 'Freelancer',
  title text not null,
  category text not null default 'Design',
  summary text not null default '',
  packages jsonb not null default '{}'::jsonb,
  addons jsonb not null default '[]'::jsonb,
  sample_url text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.direct_messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references auth.users(id) on delete cascade,
  recipient_id uuid not null references auth.users(id) on delete cascade,
  sender_name text not null default 'User',
  context_type text not null default 'direct' check (context_type in ('direct', 'project', 'job')),
  context_label text not null default '',
  body text not null,
  attachment_url text not null default '',
  attachment_name text not null default '',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.project_tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  assignee text not null default 'You',
  priority text not null default 'Medium' check (priority in ('Low', 'Medium', 'High')),
  due_date date,
  status text not null default 'Todo' check (status in ('Todo', 'Doing', 'Done')),
  created_at timestamptz not null default now()
);

create table if not exists public.contracts (
  id uuid primary key default gen_random_uuid(),
  studio_id uuid not null references public.studios(id) on delete cascade,
  project_id uuid references public.projects(id) on delete cascade,
  title text not null,
  terms text not null default '',
  amount_inr numeric(12,2) not null default 0,
  signed_by_freelancer boolean not null default true,
  signed_by_client boolean not null default false,
  signed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  reviewer_id uuid not null references auth.users(id) on delete cascade,
  reviewee_id uuid not null references auth.users(id) on delete cascade,
  reviewer_name text not null default 'User',
  reviewee_name text not null default 'User',
  project_title text not null default '',
  reviewer_role text not null default 'client' check (reviewer_role in ('client', 'freelancer')),
  rating int not null check (rating >= 1 and rating <= 5),
  comment text not null default '',
  verified boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null default 'system' check (kind in ('job', 'proposal', 'message', 'deadline', 'payment', 'system')),
  title text not null,
  body text not null default '',
  link_tab text not null default 'overview',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.reports_disputes (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reporter_email text not null default '',
  target_label text not null,
  kind text not null default 'report_user' check (kind in ('report_user', 'fraud', 'dispute', 'refund', 'cancellation')),
  reason text not null,
  status text not null default 'Open' check (status in ('Open', 'Investigating', 'Resolved', 'Refunded')),
  resolution_note text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.blocked_users (
  id uuid primary key default gen_random_uuid(),
  blocker_id uuid not null references auth.users(id) on delete cascade,
  blocked_user_id uuid references auth.users(id) on delete cascade,
  blocked_label text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  user_email text not null default '',
  category text not null default 'help' check (category in ('help', 'bug', 'billing')),
  subject text not null,
  message text not null,
  status text not null default 'Open' check (status in ('Open', 'In Progress', 'Resolved')),
  created_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  studio_id uuid references public.studios(id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  invoice_id uuid references public.invoices(id) on delete set null,
  tx_ref text not null,
  kind text not null default 'invoice_payment' check (kind in ('invoice_payment', 'milestone', 'subscription', 'refund')),
  method text not null default 'UPI',
  amount_inr numeric(12,2) not null default 0,
  status text not null default 'Completed' check (status in ('Completed', 'Pending', 'Refunded', 'Cancelled')),
  note text not null default '',
  created_at timestamptz not null default now()
);

-- 7. Marketplace v3.0 Indexes, Grants, RLS Policies & Realtime
create index if not exists idx_portfolio_owner on public.portfolio_items(owner_id);
create index if not exists idx_jobs_client on public.jobs(client_id);
create index if not exists idx_jobs_status on public.jobs(status);
create index if not exists idx_saved_jobs_user on public.saved_jobs(user_id);
create index if not exists idx_proposals_job on public.proposals(job_id);
create index if not exists idx_proposals_freelancer on public.proposals(freelancer_id);
create index if not exists idx_services_freelancer on public.services(freelancer_id);
create index if not exists idx_dm_sender on public.direct_messages(sender_id, created_at desc);
create index if not exists idx_dm_recipient on public.direct_messages(recipient_id, created_at desc);
create index if not exists idx_tasks_project on public.project_tasks(project_id);
create index if not exists idx_contracts_studio on public.contracts(studio_id);
create index if not exists idx_contracts_project on public.contracts(project_id);
create index if not exists idx_reviews_reviewee on public.reviews(reviewee_id);
create index if not exists idx_reviews_reviewer on public.reviews(reviewer_id);
create index if not exists idx_notif_user on public.notifications(user_id, created_at desc);
create index if not exists idx_reports_reporter on public.reports_disputes(reporter_id);
create index if not exists idx_blocked_blocker on public.blocked_users(blocker_id);
create index if not exists idx_blocked_user on public.blocked_users(blocked_user_id);
create index if not exists idx_support_user on public.support_tickets(user_id);
create index if not exists idx_tx_owner on public.transactions(owner_id, created_at desc);
create index if not exists idx_tx_studio on public.transactions(studio_id);
create index if not exists idx_tx_invoice on public.transactions(invoice_id);

grant select, insert, update, delete on
  public.profiles, public.portfolio_items, public.jobs, public.saved_jobs,
  public.proposals, public.services, public.direct_messages, public.project_tasks,
  public.contracts, public.reviews, public.notifications, public.reports_disputes,
  public.blocked_users, public.support_tickets, public.transactions
to authenticated;

alter table public.profiles enable row level security;
alter table public.portfolio_items enable row level security;
alter table public.jobs enable row level security;
alter table public.saved_jobs enable row level security;
alter table public.proposals enable row level security;
alter table public.services enable row level security;
alter table public.direct_messages enable row level security;
alter table public.project_tasks enable row level security;
alter table public.contracts enable row level security;
alter table public.reviews enable row level security;
alter table public.notifications enable row level security;
alter table public.reports_disputes enable row level security;
alter table public.blocked_users enable row level security;
alter table public.support_tickets enable row level security;
alter table public.transactions enable row level security;

drop policy if exists "Read public or own profile" on public.profiles;
create policy "Read public or own profile" on public.profiles for select to authenticated
  using (privacy_public_profile = true or id = (select auth.uid()) or public.is_platform_admin());
drop policy if exists "Manage own profile" on public.profiles;
create policy "Manage own profile" on public.profiles for insert to authenticated
  with check (id = (select auth.uid()));
drop policy if exists "Update own profile or admin" on public.profiles;
create policy "Update own profile or admin" on public.profiles for update to authenticated
  using (id = (select auth.uid()) or public.is_platform_admin())
  with check (id = (select auth.uid()) or public.is_platform_admin());

drop policy if exists "Read portfolios" on public.portfolio_items;
create policy "Read portfolios" on public.portfolio_items for select to authenticated using (true);
drop policy if exists "Manage own portfolio" on public.portfolio_items;
create policy "Manage own portfolio" on public.portfolio_items for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

drop policy if exists "Browse jobs" on public.jobs;
create policy "Browse jobs" on public.jobs for select to authenticated
  using (status = 'Open' or client_id = (select auth.uid()) or public.is_platform_admin());
drop policy if exists "Manage own jobs" on public.jobs;
create policy "Manage own jobs" on public.jobs for all to authenticated
  using (client_id = (select auth.uid()) or public.is_platform_admin())
  with check (client_id = (select auth.uid()) or public.is_platform_admin());

drop policy if exists "Manage saved jobs" on public.saved_jobs;
create policy "Manage saved jobs" on public.saved_jobs for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists "View relevant proposals" on public.proposals;
create policy "View relevant proposals" on public.proposals for select to authenticated
  using (
    freelancer_id = (select auth.uid())
    or exists (select 1 from public.jobs j where j.id = job_id and j.client_id = (select auth.uid()))
    or public.is_platform_admin()
  );
drop policy if exists "Create proposal" on public.proposals;
create policy "Create proposal" on public.proposals for insert to authenticated
  with check (freelancer_id = (select auth.uid()));
drop policy if exists "Update proposal by participant" on public.proposals;
create policy "Update proposal by participant" on public.proposals for update to authenticated
  using (
    freelancer_id = (select auth.uid())
    or exists (select 1 from public.jobs j where j.id = job_id and j.client_id = (select auth.uid()))
    or public.is_platform_admin()
  )
  with check (
    freelancer_id = (select auth.uid())
    or exists (select 1 from public.jobs j where j.id = job_id and j.client_id = (select auth.uid()))
    or public.is_platform_admin()
  );

drop policy if exists "Browse services" on public.services;
create policy "Browse services" on public.services for select to authenticated
  using (active = true or freelancer_id = (select auth.uid()) or public.is_platform_admin());
drop policy if exists "Manage own services" on public.services;
create policy "Manage own services" on public.services for all to authenticated
  using (freelancer_id = (select auth.uid()) or public.is_platform_admin())
  with check (freelancer_id = (select auth.uid()) or public.is_platform_admin());

drop policy if exists "Read own messages" on public.direct_messages;
create policy "Read own messages" on public.direct_messages for select to authenticated
  using (sender_id = (select auth.uid()) or recipient_id = (select auth.uid()));
drop policy if exists "Send messages" on public.direct_messages;
create policy "Send messages" on public.direct_messages for insert to authenticated
  with check (sender_id = (select auth.uid()));
drop policy if exists "Mark received messages read" on public.direct_messages;
create policy "Mark received messages read" on public.direct_messages for update to authenticated
  using (recipient_id = (select auth.uid())) with check (recipient_id = (select auth.uid()));

drop policy if exists "Owners manage project tasks" on public.project_tasks;
create policy "Owners manage project tasks" on public.project_tasks for all to authenticated
  using (exists (select 1 from public.projects p where p.id = project_id and public.is_studio_owner(p.studio_id)))
  with check (exists (select 1 from public.projects p where p.id = project_id and public.is_studio_owner(p.studio_id)));

drop policy if exists "Owners manage contracts" on public.contracts;
create policy "Owners manage contracts" on public.contracts for all to authenticated
  using (public.is_studio_owner(studio_id)) with check (public.is_studio_owner(studio_id));

drop policy if exists "Read verified reviews" on public.reviews;
create policy "Read verified reviews" on public.reviews for select to authenticated using (true);
drop policy if exists "Post reviews" on public.reviews;
create policy "Post reviews" on public.reviews for insert to authenticated
  with check (reviewer_id = (select auth.uid()));

drop policy if exists "Manage own notifications" on public.notifications;
create policy "Manage own notifications" on public.notifications for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

drop policy if exists "Manage own or admin reports" on public.reports_disputes;
create policy "Manage own or admin reports" on public.reports_disputes for select to authenticated
  using (reporter_id = (select auth.uid()) or public.is_platform_admin());
drop policy if exists "Create reports" on public.reports_disputes;
create policy "Create reports" on public.reports_disputes for insert to authenticated
  with check (reporter_id = (select auth.uid()));
drop policy if exists "Admin resolve reports" on public.reports_disputes;
create policy "Admin resolve reports" on public.reports_disputes for update to authenticated
  using (public.is_platform_admin()) with check (public.is_platform_admin());

drop policy if exists "Manage blocked users" on public.blocked_users;
create policy "Manage blocked users" on public.blocked_users for all to authenticated
  using (blocker_id = (select auth.uid())) with check (blocker_id = (select auth.uid()));

drop policy if exists "View own or admin support" on public.support_tickets;
create policy "View own or admin support" on public.support_tickets for select to authenticated
  using (user_id = (select auth.uid()) or public.is_platform_admin());
drop policy if exists "Create support ticket" on public.support_tickets;
create policy "Create support ticket" on public.support_tickets for insert to authenticated
  with check (user_id = (select auth.uid()));
drop policy if exists "Admin update support" on public.support_tickets;
create policy "Admin update support" on public.support_tickets for update to authenticated
  using (public.is_platform_admin()) with check (public.is_platform_admin());

drop policy if exists "Manage own or admin transactions" on public.transactions;
create policy "Manage own or admin transactions" on public.transactions for select to authenticated
  using (owner_id = (select auth.uid()) or public.is_platform_admin());
drop policy if exists "Insert own transactions" on public.transactions;
create policy "Insert own transactions" on public.transactions for insert to authenticated
  with check (owner_id = (select auth.uid()));
drop policy if exists "Update own or admin transactions" on public.transactions;
create policy "Update own or admin transactions" on public.transactions for update to authenticated
  using (owner_id = (select auth.uid()) or public.is_platform_admin())
  with check (owner_id = (select auth.uid()) or public.is_platform_admin());

drop policy if exists "Admin view studios" on public.studios;
create policy "Admin view studios" on public.studios for select to authenticated
  using (public.is_platform_admin());
drop policy if exists "Admin update studio plans" on public.studios;
create policy "Admin update studio plans" on public.studios for update to authenticated
  using (public.is_platform_admin()) with check (public.is_platform_admin());
drop policy if exists "Admin view all projects" on public.projects;
create policy "Admin view all projects" on public.projects for select to authenticated
  using (public.is_platform_admin());
drop policy if exists "Admin view subscriptions" on public.subscriptions;
create policy "Admin view subscriptions" on public.subscriptions for select to authenticated
  using (public.is_platform_admin());

do $$
begin
  alter publication supabase_realtime add table public.direct_messages;
  alter publication supabase_realtime add table public.notifications;
exception when others then null;
end $$;


-- 8. Beat Upwork v4.0 — Niche Specialization, Video Proof, Anti-Spam Bid Caps & Escrow
alter table public.profiles
  add column if not exists niche text not null default 'Web & Portals',
  add column if not exists intro_video_url text not null default '',
  add column if not exists response_time text not null default '~1 hr';

alter table public.jobs
  add column if not exists max_bids int not null default 12 check (max_bids >= 3 and max_bids <= 50),
  add column if not exists client_hire_rate int not null default 92 check (client_hire_rate >= 0 and client_hire_rate <= 100),
  add column if not exists verified_payment boolean not null default true;

alter table public.proposals
  add column if not exists intro_video_url text not null default '',
  add column if not exists milestones_plan text not null default '';

alter table public.contracts
  add column if not exists escrow_protected boolean not null default true;

create index if not exists idx_payment_events_owner on public.payment_events(owner_id);
create index if not exists idx_saved_jobs_job on public.saved_jobs(job_id);


-- 9. Optimized Single-Policy RLS & Public Freelancer Showcase RPC (?talent=<uuid>)
insert into public.profiles (id, role, full_name, email, headline, company_name, verified_badge)
select
  u.id,
  case when lower(coalesce(u.email, '')) = 'akshay80775@gmail.com' then 'admin' else 'freelancer' end,
  coalesce(nullif(trim(u.raw_user_meta_data->>'full_name'), ''), split_part(coalesce(u.email, 'User'), '@', 1)),
  coalesce(u.email, ''),
  'Freelancer on Vela Workshop',
  coalesce(s.studio_name, 'Vela Workshop'),
  (lower(coalesce(u.email, '')) = 'akshay80775@gmail.com' or u.email_confirmed_at is not null)
from auth.users u
left join public.studios s on s.owner_id = u.id
on conflict (id) do nothing;

drop policy if exists "Manage own jobs" on public.jobs;
create policy "Insert own jobs" on public.jobs for insert to authenticated
  with check (client_id = (select auth.uid()) or public.is_platform_admin());
create policy "Update own jobs" on public.jobs for update to authenticated
  using (client_id = (select auth.uid()) or public.is_platform_admin())
  with check (client_id = (select auth.uid()) or public.is_platform_admin());
create policy "Delete own jobs" on public.jobs for delete to authenticated
  using (client_id = (select auth.uid()) or public.is_platform_admin());

drop policy if exists "Manage own portfolio" on public.portfolio_items;
create policy "Insert own portfolio" on public.portfolio_items for insert to authenticated
  with check (owner_id = (select auth.uid()));
create policy "Update own portfolio" on public.portfolio_items for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy "Delete own portfolio" on public.portfolio_items for delete to authenticated
  using (owner_id = (select auth.uid()));

drop policy if exists "Manage own services" on public.services;
create policy "Insert own services" on public.services for insert to authenticated
  with check (freelancer_id = (select auth.uid()) or public.is_platform_admin());
create policy "Update own services" on public.services for update to authenticated
  using (freelancer_id = (select auth.uid()) or public.is_platform_admin())
  with check (freelancer_id = (select auth.uid()) or public.is_platform_admin());
create policy "Delete own services" on public.services for delete to authenticated
  using (freelancer_id = (select auth.uid()) or public.is_platform_admin());

drop policy if exists "Owners manage projects" on public.projects;
drop policy if exists "Admin view all projects" on public.projects;
create policy "Read own or admin projects" on public.projects for select to authenticated
  using (public.is_studio_owner(studio_id) or public.is_platform_admin());
create policy "Insert own projects" on public.projects for insert to authenticated
  with check (public.is_studio_owner(studio_id));
create policy "Update own projects" on public.projects for update to authenticated
  using (public.is_studio_owner(studio_id)) with check (public.is_studio_owner(studio_id));
create policy "Delete own projects" on public.projects for delete to authenticated
  using (public.is_studio_owner(studio_id));

drop policy if exists "Owners manage studio" on public.studios;
drop policy if exists "Admin view studios" on public.studios;
drop policy if exists "Admin update studio plans" on public.studios;
create policy "Read own or admin studios" on public.studios for select to authenticated
  using ((select auth.uid()) = owner_id or public.is_platform_admin());
create policy "Insert own studio" on public.studios for insert to authenticated
  with check ((select auth.uid()) = owner_id);
create policy "Update own or admin studio" on public.studios for update to authenticated
  using ((select auth.uid()) = owner_id or public.is_platform_admin())
  with check ((select auth.uid()) = owner_id or public.is_platform_admin());
create policy "Delete own studio" on public.studios for delete to authenticated
  using ((select auth.uid()) = owner_id);

drop policy if exists "Owners read own subscriptions" on public.subscriptions;
drop policy if exists "Admin view subscriptions" on public.subscriptions;
create policy "Read own or admin subscriptions" on public.subscriptions for select to authenticated
  using ((select auth.uid()) = owner_id or public.is_platform_admin());

create or replace function public.get_public_talent(p_talent_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_profile public.profiles%rowtype;
  v_rating numeric(3,1);
  v_rev_count int;
begin
  if p_talent_id is null then return null; end if;
  select * into v_profile from public.profiles
  where id = p_talent_id and privacy_public_profile = true and is_blocked = false
  limit 1;
  if not found then return null; end if;

  select coalesce(round(avg(rating)::numeric, 1), 5.0), count(*)
  into v_rating, v_rev_count
  from public.reviews where reviewee_id = v_profile.id;

  return jsonb_build_object(
    'id', v_profile.id,
    'fullName', v_profile.full_name,
    'headline', v_profile.headline,
    'niche', v_profile.niche,
    'bio', v_profile.bio,
    'avatarUrl', v_profile.avatar_url,
    'skills', v_profile.skills,
    'experienceYears', v_profile.experience_years,
    'hourlyRateInr', v_profile.hourly_rate_inr,
    'responseTime', v_profile.response_time,
    'introVideoUrl', v_profile.intro_video_url,
    'companyName', v_profile.company_name,
    'companyWebsite', v_profile.company_website,
    'verifiedBadge', v_profile.verified_badge,
    'rating', v_rating,
    'completedProjects', v_rev_count,
    'portfolio', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', pf.id, 'title', pf.title, 'category', pf.category,
        'imageUrl', pf.image_url, 'projectUrl', pf.project_url, 'summary', pf.summary
      ) order by pf.created_at desc)
      from public.portfolio_items pf where pf.owner_id = v_profile.id
    ), '[]'::jsonb),
    'services', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', s.id, 'title', s.title, 'category', s.category, 'summary', s.summary,
        'packages', s.packages, 'addons', s.addons, 'sampleUrl', s.sample_url
      ) order by s.created_at desc)
      from public.services s where s.freelancer_id = v_profile.id and s.active = true
    ), '[]'::jsonb),
    'reviews', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', r.id, 'reviewerName', r.reviewer_name, 'reviewerRole', r.reviewer_role,
        'projectTitle', r.project_title, 'rating', r.rating, 'comment', r.comment,
        'verified', r.verified, 'createdAt', to_char(r.created_at, 'Mon DD, YYYY')
      ) order by r.created_at desc)
      from public.reviews r where r.reviewee_id = v_profile.id
    ), '[]'::jsonb)
  );
end;
$$;

revoke execute on function public.get_public_talent(uuid) from public;
grant execute on function public.get_public_talent(uuid) to anon, authenticated;


-- 10. Upwork Parity v5.0 — Work Diary Time Logs, Scope Changes, Availability & Public Portal Contracts
create table if not exists public.time_logs (
  id uuid primary key default gen_random_uuid(),
  studio_id uuid not null references public.studios(id) on delete cascade,
  project_id uuid not null references public.projects(id) on delete cascade,
  logged_by text not null default 'You',
  work_date date not null default current_date,
  hours numeric(6,2) not null check (hours > 0 and hours <= 24),
  hourly_rate_inr numeric(10,2) not null default 1500,
  memo text not null default '',
  billed boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_time_logs_studio on public.time_logs(studio_id, work_date desc);
create index if not exists idx_time_logs_project on public.time_logs(project_id);

grant select, insert, update, delete on public.time_logs to authenticated;
alter table public.time_logs enable row level security;

drop policy if exists "Owners manage time logs" on public.time_logs;
create policy "Owners manage time logs" on public.time_logs
  for all to authenticated
  using (public.is_studio_owner(studio_id))
  with check (public.is_studio_owner(studio_id));

alter table public.contracts
  add column if not exists change_request_note text not null default '',
  add column if not exists change_request_inr numeric(12,2) not null default 0,
  add column if not exists change_request_status text not null default 'None' check (change_request_status in ('None', 'Pending', 'Approved', 'Declined'));

alter table public.profiles
  add column if not exists availability text not null default 'Available Now' check (availability in ('Available Now', '30+ hrs/wk', 'Part-Time', 'Busy')),
  add column if not exists languages text[] not null default '{English,Hindi}';

create or replace function public.get_public_portal(p_slug text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_client public.clients%rowtype;
  v_studio public.studios%rowtype;
begin
  if p_slug is null or length(p_slug) < 12 then return null; end if;
  select * into v_client from public.clients where portal_slug = p_slug limit 1;
  if not found then return null; end if;
  select * into v_studio from public.studios where id = v_client.studio_id limit 1;

  return jsonb_build_object(
    'settings', jsonb_build_object(
      'studioName', v_studio.studio_name,
      'tagline', v_studio.tagline,
      'accentHex', v_studio.accent_hex,
      'logoDataUrl', v_studio.logo_url,
      'businessAddress', v_studio.business_address,
      'taxRate', v_studio.tax_rate,
      'upiId', v_studio.upi_id,
      'paymentLink', v_studio.payment_link,
      'plan', v_studio.plan
    ),
    'currency', v_studio.currency,
    'client', jsonb_build_object(
      'id', v_client.id,
      'portalSlug', v_client.portal_slug,
      'name', v_client.name,
      'company', v_client.company,
      'email', v_client.email,
      'phone', v_client.phone,
      'color', v_client.color
    ),
    'projects', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', p.id, 'clientId', p.client_id, 'title', p.title,
        'category', p.category, 'status', p.status, 'dueDate', p.due_date,
        'budgetUsd', p.budget_usd, 'description', p.description,
        'milestones', coalesce((
          select jsonb_agg(jsonb_build_object('id', m.id, 'title', m.title, 'done', m.done) order by m.sort_order, m.id)
          from public.milestones m where m.project_id = p.id
        ), '[]'::jsonb),
        'messages', coalesce((
          select jsonb_agg(jsonb_build_object('id', msg.id, 'author', msg.author, 'sender', msg.sender_name, 'text', msg.body, 'time', to_char(msg.created_at, 'Mon DD HH24:MI')) order by msg.created_at asc)
          from public.messages msg where msg.project_id = p.id
        ), '[]'::jsonb)
      ) order by p.created_at desc)
      from public.projects p where p.client_id = v_client.id
    ), '[]'::jsonb),
    'deliverables', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', d.id, 'projectId', d.project_id, 'title', d.title,
        'version', d.version, 'type', d.file_type, 'accent', d.accent,
        'previewUrl', d.preview_url, 'externalUrl', d.external_url,
        'status', d.status, 'note', d.note,
        'updatedAt', to_char(d.updated_at, 'Mon DD HH24:MI')
      ) order by d.updated_at desc)
      from public.deliverables d join public.projects p on p.id = d.project_id
      where p.client_id = v_client.id
    ), '[]'::jsonb),
    'invoices', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', i.id, 'number', i.number, 'clientId', i.client_id,
        'projectId', i.project_id, 'issueDate', i.issue_date,
        'dueDate', i.due_date, 'amountUsd', i.amount_usd,
        'status', i.status, 'items', i.items
      ) order by i.created_at desc)
      from public.invoices i where i.client_id = v_client.id
    ), '[]'::jsonb),
    'tasks', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', tk.id, 'projectId', tk.project_id, 'title', tk.title,
        'assignee', tk.assignee, 'priority', tk.priority,
        'dueDate', tk.due_date, 'status', tk.status
      ) order by tk.created_at desc)
      from public.project_tasks tk join public.projects p on p.id = tk.project_id
      where p.client_id = v_client.id
    ), '[]'::jsonb),
    'contracts', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', ct.id, 'projectId', ct.project_id, 'title', ct.title,
        'terms', ct.terms, 'amountInr', ct.amount_inr, 'escrowProtected', ct.escrow_protected,
        'signedByFreelancer', ct.signed_by_freelancer, 'signedByClient', ct.signed_by_client,
        'signedAt', to_char(ct.signed_at, 'YYYY-MM-DD'),
        'changeRequestNote', ct.change_request_note, 'changeRequestInr', ct.change_request_inr,
        'changeRequestStatus', ct.change_request_status
      ) order by ct.created_at desc)
      from public.contracts ct join public.projects p on p.id = ct.project_id
      where p.client_id = v_client.id
    ), '[]'::jsonb)
  );
end;
$$;

create or replace function public.public_sign_contract(p_slug text, p_contract_id uuid)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_client public.clients%rowtype;
  v_title text;
begin
  if p_slug is null or length(p_slug) < 12 then return false; end if;
  select * into v_client from public.clients where portal_slug = p_slug limit 1;
  if not found then return false; end if;

  update public.contracts ct
  set signed_by_client = true,
      signed_at = coalesce(ct.signed_at, now())
  from public.projects p
  where ct.id = p_contract_id and ct.project_id = p.id and p.client_id = v_client.id
  returning ct.title into v_title;

  if v_title is null then return false; end if;

  insert into public.activity_logs (studio_id, text, tone)
  values (v_client.studio_id, v_client.name || ' signed agreement "' || v_title || '"', 'success');
  return true;
end;
$$;

revoke execute on function public.public_sign_contract(text, uuid) from public;
grant execute on function public.public_sign_contract(text, uuid) to anon, authenticated;
