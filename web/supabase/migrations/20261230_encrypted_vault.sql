-- ============================================================================
-- CreatorPilot Option B: Zero-Knowledge Encrypted Vault Migration
-- Stores AES-256-GCM encrypted Gemini API keys & YouTube OAuth Refresh Tokens.
-- STRICT DENY-ALL RLS for client roles (anon / authenticated):
-- ONLY the server-side Supabase Edge Function (service_role) can read/write.
-- Owner Admin Console CANNOT read user keys or tokens.
-- ============================================================================

create table if not exists public.user_secrets (
  user_id uuid primary key references auth.users(id) on delete cascade,
  gemini_key_enc text,
  gemini_key_mask text,
  yt_refresh_token_enc text,
  yt_channel_id text,
  yt_channel_title text,
  yt_channel_subs bigint default 0,
  yt_channel_views bigint default 0,
  yt_channel_videos bigint default 0,
  updated_at timestamptz not null default now()
);

alter table public.user_secrets enable row level security;
alter table public.user_secrets force row level security;

-- Explicitly revoke all direct client access (Edge Function uses service_role)
revoke all on public.user_secrets from anon, authenticated;

-- No SELECT / INSERT / UPDATE / DELETE policies created intentionally:
-- with FORCE RLS enabled and zero policies, clients are 100% blocked.
