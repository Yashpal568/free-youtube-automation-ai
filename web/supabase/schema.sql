-- ============================================================================
-- CreatorPilot — Multi-Tenant Production Schema (Supabase Postgres)
-- STRICT FORCE ROW LEVEL SECURITY + ZERO-KNOWLEDGE BYOK ARCHITECTURE
-- Official UPI Receiver: yash38687-1@oksbi | Plan Price: ₹99/month ONLY
-- ============================================================================

-- 1. PROFILES (1:1 with auth.users) — created first so SQL helper can reference it
create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  email text not null unique,
  display_name text,
  plan text not null default 'FREE' check (plan in ('FREE', 'PRO')),
  status text not null default 'ACTIVE' check (status in ('ACTIVE', 'PENDING', 'SUSPENDED')),
  is_owner boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Helper function: safely check if the current authenticated user is the owner
-- Uses SECURITY DEFINER to avoid infinite RLS recursion when querying profiles.
create or replace function public.is_creatorpilot_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.is_owner = true
  );
$$;

-- 2. PAYMENT REQUESTS (₹99/mo Creator Pro via UPI: yash38687-1@oksbi)
create table if not exists public.payment_requests (
  id text primary key,
  user_id uuid references auth.users(id) on delete set null default auth.uid(),
  user_email text not null,
  plan_name text not null default 'Creator Pro',
  amount_inr integer not null default 99 check (amount_inr = 99),
  upi_id text not null default 'yash38687-1@oksbi',
  utr_ref text not null check (char_length(trim(utr_ref)) >= 6),
  status text not null default 'PENDING' check (status in ('PENDING', 'APPROVED', 'REJECTED')),
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

-- 3. UPLOAD QUEUE (Strictly tenant-isolated)
create table if not exists public.upload_queue (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade not null default auth.uid(),
  channel_id text not null default 'default',
  video_filename text not null,
  title text not null,
  description text default '',
  tags text default '',
  schedule_ist text not null,
  is_short boolean not null default true,
  status text not null default 'SCHEDULED' check (status in ('DRAFT', 'SCHEDULED', 'UPLOADING', 'UPLOADED', 'FAILED')),
  youtube_video_id text,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. ANALYTICS AUDITS (Self-adapting Gemini audits per tenant)
create table if not exists public.analytics_audits (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade not null default auth.uid(),
  channel_id text,
  title text not null,
  summary text not null,
  recommended_slot_ist text default '19:00',
  raw_metrics jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 5. AI STRATEGY (Auto-adapted default posting slot & formula per tenant)
create table if not exists public.ai_strategy (
  user_id uuid references auth.users(id) on delete cascade primary key default auth.uid(),
  version text not null default 'v1.0',
  default_slot_ist text not null default '19:00',
  winning_format text default 'Shorts (9:16)',
  notes text default '',
  updated_at timestamptz not null default now()
);

-- Helpful indexes
create index if not exists idx_upload_queue_user_id on public.upload_queue(user_id, created_at desc);
create index if not exists idx_analytics_audits_user_id on public.analytics_audits(user_id, created_at desc);
create index if not exists idx_payment_requests_status on public.payment_requests(status, created_at desc);
create index if not exists idx_payment_requests_user_id on public.payment_requests(user_id, created_at desc);

-- ============================================================================
-- AUTO-PROVISION TRIGGER: public.profiles on Supabase Auth Sign Up
-- ============================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name, plan, status, is_owner)
  values (
    new.id,
    lower(new.email),
    coalesce(nullif(new.raw_user_meta_data->>'display_name', ''), split_part(new.email, '@', 1)),
    'FREE',
    'ACTIVE',
    (lower(new.email) = 'yash38688@gmail.com')
  )
  on conflict (id) do update
    set email = excluded.email,
        updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- ATOMIC OWNER RPC: Approve or Reject a ₹99 Payment Request
-- Updates BOTH payment_requests.status AND profiles.plan in a single transaction
-- ============================================================================
create or replace function public.owner_decide_payment(
  p_payment_id text,
  p_decision text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_req public.payment_requests%rowtype;
begin
  if not public.is_creatorpilot_owner() then
    raise exception 'Unauthorized: Owner privileges required.';
  end if;

  if p_decision not in ('APPROVED', 'REJECTED') then
    raise exception 'Invalid decision. Expected APPROVED or REJECTED.';
  end if;

  update public.payment_requests
     set status = p_decision,
         reviewed_at = now()
   where id = p_payment_id
  returning * into v_req;

  if not found then
    raise exception 'Payment request % not found.', p_payment_id;
  end if;

  if p_decision = 'APPROVED' then
    update public.profiles
       set plan = 'PRO',
           status = 'ACTIVE',
           updated_at = now()
     where (v_req.user_id is not null and id = v_req.user_id)
        or lower(email) = lower(v_req.user_email);
  end if;

  return jsonb_build_object(
    'id', v_req.id,
    'user_email', v_req.user_email,
    'status', v_req.status,
    'plan_updated', (p_decision = 'APPROVED')
  );
end;
$$;

-- ============================================================================
-- ENABLE + FORCE ROW LEVEL SECURITY ON ALL TENANT TABLES
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.profiles force row level security;

alter table public.payment_requests enable row level security;
alter table public.payment_requests force row level security;

alter table public.upload_queue enable row level security;
alter table public.upload_queue force row level security;

alter table public.analytics_audits enable row level security;
alter table public.analytics_audits force row level security;

alter table public.ai_strategy enable row level security;
alter table public.ai_strategy force row level security;

-- ============================================================================
-- POLICIES: PROFILES
-- Tenants can read/update only their own non-privileged fields.
-- Owner (is_owner = true) can read and manage all profiles.
-- ============================================================================
drop policy if exists "owner_or_self_profiles" on public.profiles;
drop policy if exists "profiles_select_own_or_owner" on public.profiles;
drop policy if exists "profiles_insert_self" on public.profiles;
drop policy if exists "profiles_update_owner" on public.profiles;
drop policy if exists "profiles_update_self_display" on public.profiles;

create policy "profiles_select_own_or_owner"
  on public.profiles for select
  using (auth.uid() = id or public.is_creatorpilot_owner());

create policy "profiles_insert_self"
  on public.profiles for insert
  with check (auth.uid() = id and is_owner = false and plan = 'FREE');

create policy "profiles_update_owner"
  on public.profiles for update
  using (public.is_creatorpilot_owner())
  with check (public.is_creatorpilot_owner());

create policy "profiles_update_self_display"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and plan = (select p.plan from public.profiles p where p.id = auth.uid())
    and status = (select p.status from public.profiles p where p.id = auth.uid())
    and is_owner = (select p.is_owner from public.profiles p where p.id = auth.uid())
  );

-- ============================================================================
-- POLICIES: PAYMENT REQUESTS
-- Tenants can insert their own PENDING ₹99 request and view only their own.
-- Owner can view, update, and delete all payment requests.
-- ============================================================================
drop policy if exists "user_submit_payment" on public.payment_requests;
drop policy if exists "owner_manage_payments" on public.payment_requests;
drop policy if exists "payments_select_own_or_owner" on public.payment_requests;
drop policy if exists "payments_insert_own" on public.payment_requests;
drop policy if exists "payments_update_owner" on public.payment_requests;
drop policy if exists "payments_delete_owner" on public.payment_requests;

create policy "payments_select_own_or_owner"
  on public.payment_requests for select
  using (auth.uid() = user_id or public.is_creatorpilot_owner());

create policy "payments_insert_own"
  on public.payment_requests for insert
  with check (
    auth.uid() = user_id
    and amount_inr = 99
    and upi_id = 'yash38687-1@oksbi'
    and status = 'PENDING'
  );

create policy "payments_update_owner"
  on public.payment_requests for update
  using (public.is_creatorpilot_owner())
  with check (public.is_creatorpilot_owner());

create policy "payments_delete_owner"
  on public.payment_requests for delete
  using (public.is_creatorpilot_owner());

-- ============================================================================
-- POLICIES: UPLOAD QUEUE (Strict tenant isolation + Owner read-only visibility)
-- User A can NEVER read/write User B. Owner (is_owner=true) can SELECT all.
-- ============================================================================
drop policy if exists "tenant_queue_only" on public.upload_queue;
drop policy if exists "owner_select_all_queue" on public.upload_queue;

create policy "tenant_queue_only"
  on public.upload_queue for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "owner_select_all_queue"
  on public.upload_queue for select
  using (public.is_creatorpilot_owner());

-- ============================================================================
-- POLICIES: ANALYTICS AUDITS (Strict tenant isolation + Owner read-only)
-- ============================================================================
drop policy if exists "tenant_audits_only" on public.analytics_audits;
drop policy if exists "owner_select_all_audits" on public.analytics_audits;

create policy "tenant_audits_only"
  on public.analytics_audits for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "owner_select_all_audits"
  on public.analytics_audits for select
  using (public.is_creatorpilot_owner());

-- ============================================================================
-- POLICIES: AI STRATEGY (Strict tenant isolation + Owner read-only)
-- ============================================================================
drop policy if exists "tenant_strategy_only" on public.ai_strategy;
drop policy if exists "owner_select_all_strategy" on public.ai_strategy;

create policy "tenant_strategy_only"
  on public.ai_strategy for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "owner_select_all_strategy"
  on public.ai_strategy for select
  using (public.is_creatorpilot_owner());

-- ============================================================================
-- POST-SETUP (Run once after signing up with yash38688@gmail.com):
-- update public.profiles set is_owner = true where lower(email) = 'yash38688@gmail.com';
-- ============================================================================
