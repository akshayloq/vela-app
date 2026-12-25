-- ============================================================================
-- Vela Studio — Production Supabase Schema (Full RLS + Public Client Portals)
-- Run once in Supabase Dashboard -> SQL Editor (or automatically via MCP).
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Core Tables
create table if not exists public.studios (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid unique not null references auth.users(id) on delete cascade,
  studio_name text not null default 'Vela Studio',
  tagline text not null default 'Client Portal',
  accent_hex text not null default '#f5b971',
  logo_url text default '',
  business_address text default '',
  currency text not null default 'USD',
  tax_rate numeric(5,2) not null default 0,
  upi_id text default '',
  payment_link text default '',
  plan text not null default 'starter' check (plan in ('starter', 'pro', 'agency')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  studio_id uuid not null references public.studios(id) on delete cascade,
  portal_slug text unique not null default encode(gen_random_bytes(8), 'hex'),
  name text not null,
  company text not null,
  email text not null,
  phone text default '',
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
  description text default '',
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
  file_type text default 'Preview',
  accent text not null default 'amber',
  preview_url text default '',
  external_url text default '',
  status text not null default 'Pending Review' check (status in ('Pending Review', 'Changes Requested', 'Approved')),
  note text default '',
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

-- Useful Indexes
create index if not exists idx_clients_studio on public.clients(studio_id);
create index if not exists idx_clients_slug on public.clients(portal_slug);
create index if not exists idx_projects_studio on public.projects(studio_id);
create index if not exists idx_projects_client on public.projects(client_id);
create index if not exists idx_deliverables_project on public.deliverables(project_id);
create index if not exists idx_invoices_studio on public.invoices(studio_id);
create index if not exists idx_messages_project on public.messages(project_id);
create index if not exists idx_activity_studio on public.activity_logs(studio_id, created_at desc);

-- 2. Helper function to check studio ownership
create or replace function public.is_studio_owner(target_studio_id uuid)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.studios s
    where s.id = target_studio_id and s.owner_id = auth.uid()
  );
$$;

-- 3. Strict Row Level Security (RLS) on every table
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
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists "Owners manage clients" on public.clients;
create policy "Owners manage clients" on public.clients
  for all using (public.is_studio_owner(studio_id)) with check (public.is_studio_owner(studio_id));

drop policy if exists "Owners manage projects" on public.projects;
create policy "Owners manage projects" on public.projects
  for all using (public.is_studio_owner(studio_id)) with check (public.is_studio_owner(studio_id));

drop policy if exists "Owners manage milestones" on public.milestones;
create policy "Owners manage milestones" on public.milestones
  for all using (
    exists (select 1 from public.projects p where p.id = project_id and public.is_studio_owner(p.studio_id))
  ) with check (
    exists (select 1 from public.projects p where p.id = project_id and public.is_studio_owner(p.studio_id))
  );

drop policy if exists "Owners manage deliverables" on public.deliverables;
create policy "Owners manage deliverables" on public.deliverables
  for all using (public.is_studio_owner(studio_id)) with check (public.is_studio_owner(studio_id));

drop policy if exists "Owners manage messages" on public.messages;
create policy "Owners manage messages" on public.messages
  for all using (
    exists (select 1 from public.projects p where p.id = project_id and public.is_studio_owner(p.studio_id))
  ) with check (
    exists (select 1 from public.projects p where p.id = project_id and public.is_studio_owner(p.studio_id))
  );

drop policy if exists "Owners manage invoices" on public.invoices;
create policy "Owners manage invoices" on public.invoices
  for all using (public.is_studio_owner(studio_id)) with check (public.is_studio_owner(studio_id));

drop policy if exists "Owners manage activity" on public.activity_logs;
create policy "Owners manage activity" on public.activity_logs
  for all using (public.is_studio_owner(studio_id)) with check (public.is_studio_owner(studio_id));

-- 4. Public Client Portal RPCs (clients open ?portal=<slug> with NO login!)
create or replace function public.get_public_portal(p_slug text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_client public.clients%rowtype;
  v_studio public.studios%rowtype;
begin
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
set search_path = public
as $$
declare
  v_client public.clients%rowtype;
  v_del_title text;
begin
  if p_status not in ('Approved', 'Changes Requested') then
    return false;
  end if;
  select * into v_client from public.clients where portal_slug = p_slug limit 1;
  if not found then return false; end if;

  update public.deliverables d
  set status = p_status,
      note = coalesce(nullif(p_note, ''), d.note),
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
set search_path = public
as $$
declare
  v_client public.clients%rowtype;
  v_project_title text;
begin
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

grant execute on function public.get_public_portal(text) to anon, authenticated;
grant execute on function public.public_review_deliverable(text, uuid, text, text) to anon, authenticated;
grant execute on function public.public_post_message(text, uuid, text) to anon, authenticated;

-- 5. Storage Bucket for real logos & deliverable previews
insert into storage.buckets (id, name, public)
values ('vela-assets', 'vela-assets', true)
on conflict (id) do nothing;

drop policy if exists "Public read vela-assets" on storage.objects;
create policy "Public read vela-assets" on storage.objects
  for select using (bucket_id = 'vela-assets');

drop policy if exists "Authenticated upload vela-assets" on storage.objects;
create policy "Authenticated upload vela-assets" on storage.objects
  for insert with check (bucket_id = 'vela-assets' and auth.role() = 'authenticated');

drop policy if exists "Owners update vela-assets" on storage.objects;
create policy "Owners update vela-assets" on storage.objects
  for update using (bucket_id = 'vela-assets' and auth.uid() = owner);
