import { cookies } from "next/headers";
import { jsonError, jsonOk } from "@/lib/api/http";
import { verifyPassword } from "@/lib/auth/password";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE,
  adminCookieOptions,
} from "@/lib/auth/cookies";
import { createAdminSession } from "@/lib/auth/session";
import {
  getRequestIp,
  isLoginThrottled,
  recordLoginAttempt,
  writeAuthAudit,
} from "@/lib/auth/login-guard";
import { query } from "@/lib/db";
import { adminLoginSchema } from "@/lib/validation/auth";

const DUMMY_PASSWORD_HASH =
  "00000000000000000000000000000000:00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Invalid login details", 400);
  }

  const ip = getRequestIp(request);
  if (await isLoginThrottled(parsed.data.email, ip)) {
    await writeAuthAudit(null, "login.throttled", { ip });
    return jsonError("Too many login attempts. Try again later.", 429);
  }

  const result = await query<{
    id: string;
    email: string;
    encrypted_password: string;
    is_active: boolean;
  }>(
    `select u.id, u.email, u.encrypted_password, a.is_active
     from auth.users u
     join public.admin_users a on a.user_id = u.id
     where lower(u.email) = lower($1)`,
    [parsed.data.email],
  );

  const user = result.rows[0];
  const valid = await verifyPassword(
    parsed.data.password,
    user?.encrypted_password ?? DUMMY_PASSWORD_HASH,
  );

  if (!user || !user.is_active || !valid) {
    await recordLoginAttempt(parsed.data.email, ip, false);
    await writeAuthAudit(user?.id ?? null, "login.failure", { ip });
    return jsonError("Invalid email or password", 401);
  }

  await recordLoginAttempt(parsed.data.email, ip, true);
  const store = await cookies();
  store.set(
    ADMIN_SESSION_COOKIE,
    await createAdminSession(user.id, user.email),
    adminCookieOptions(ADMIN_SESSION_MAX_AGE),
  );
  await writeAuthAudit(user.id, "login.success", { ip });

  return jsonOk({ ok: true });
}
