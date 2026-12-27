import "server-only";
import { query } from "@/lib/db";

const MAX_EMAIL_FAILURES = 5;
const MAX_IP_FAILURES = 20;

export function getRequestIp(request: Request) {
  if (process.env.VERCEL) {
    const forwarded = request.headers.get("x-forwarded-for");
    const first = forwarded?.split(",")[0]?.trim();
    if (first) {
      return first;
    }
  }
  return "local";
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export async function isLoginThrottled(email: string, ip: string) {
  const result = await query<{ email_failures: string; ip_failures: string }>(
    `select
       count(*) filter (
         where email_normalized = $1 and succeeded = false
       )::text as email_failures,
       count(*) filter (
         where ip = $2 and succeeded = false
       )::text as ip_failures
     from public.admin_login_attempts
     where created_at > now() - interval '15 minutes'`,
    [normalizeEmail(email), ip],
  );
  const emailFailures = Number(result.rows[0]?.email_failures ?? 0);
  const ipFailures = Number(result.rows[0]?.ip_failures ?? 0);
  return emailFailures >= MAX_EMAIL_FAILURES || ipFailures >= MAX_IP_FAILURES;
}

export async function recordLoginAttempt(
  email: string,
  ip: string,
  succeeded: boolean,
) {
  await query(
    `insert into public.admin_login_attempts (email_normalized, ip, succeeded)
     values ($1, $2, $3)`,
    [normalizeEmail(email), ip, succeeded],
  );
}

export async function writeAuthAudit(
  actorUserId: string | null,
  action: string,
  metadata: Record<string, unknown> = {},
) {
  await query(
    `insert into public.audit_logs (actor_user_id, action, entity_type, entity_id, metadata)
     values ($1, $2, 'admin_auth', $1, $3::jsonb)`,
    [actorUserId, action, JSON.stringify(metadata)],
  );
}
