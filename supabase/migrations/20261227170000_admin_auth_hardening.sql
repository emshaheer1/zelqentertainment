-- ZelQ Entertainment admin authentication hardening.
-- Adds MFA, revocable sessions, login throttling, and recovery support.

alter table public.admin_users
  add column if not exists mfa_enabled boolean not null default false;

alter table public.admin_users
  add column if not exists mfa_secret_encrypted text;

alter table public.admin_users
  add column if not exists mfa_pending_secret_encrypted text;

alter table public.admin_users
  add column if not exists mfa_backup_code_hashes text[] not null default '{}';

create table if not exists public.admin_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create index if not exists admin_sessions_user_id_idx
  on public.admin_sessions (user_id);

create index if not exists admin_sessions_expires_at_idx
  on public.admin_sessions (expires_at);

create table if not exists public.admin_login_attempts (
  id uuid primary key default gen_random_uuid(),
  email_normalized text not null,
  ip text not null,
  succeeded boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists admin_login_attempts_email_created_idx
  on public.admin_login_attempts (email_normalized, created_at desc);

create index if not exists admin_login_attempts_ip_created_idx
  on public.admin_login_attempts (ip, created_at desc);

alter table public.admin_sessions enable row level security;
alter table public.admin_login_attempts enable row level security;

revoke all on public.admin_sessions from public, anon, authenticated;
revoke all on public.admin_login_attempts from public, anon, authenticated;
grant all on public.admin_sessions to service_role;
grant all on public.admin_login_attempts to service_role;
