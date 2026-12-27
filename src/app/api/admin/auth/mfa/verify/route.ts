import { cookies } from "next/headers";
import { jsonError, jsonOk } from "@/lib/api/http";
import {
  ADMIN_MFA_COOKIE,
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE,
  adminCookieOptions,
} from "@/lib/auth/cookies";
import {
  getRequestIp,
  isLoginThrottled,
  recordLoginAttempt,
  writeAuthAudit,
} from "@/lib/auth/login-guard";
import { decryptSecret, hashToken } from "@/lib/auth/secret-box";
import { createAdminSession, getPendingMfa } from "@/lib/auth/session";
import { normalizeBackupCode, verifyTotpCode } from "@/lib/auth/totp";
import { query } from "@/lib/db";
import { adminMfaCodeSchema } from "@/lib/validation/auth";

export async function POST(request: Request) {
  const pending = await getPendingMfa();
  if (!pending || pending.purpose !== "verify") {
    return jsonError("Sign in again to continue.", 401);
  }

  const ip = getRequestIp(request);
  if (await isLoginThrottled(pending.email, ip)) {
    await writeAuthAudit(pending.userId, "mfa.throttled", { ip });
    return jsonError("Too many login attempts. Try again later.", 429);
  }

  const parsed = adminMfaCodeSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return jsonError("Enter an authenticator or backup code.", 400);
  }

  const result = await query<{
    mfa_secret_encrypted: string | null;
    mfa_backup_code_hashes: string[];
    mfa_enabled: boolean;
    is_active: boolean;
  }>(
    `select mfa_secret_encrypted, mfa_backup_code_hashes, mfa_enabled, is_active
     from public.admin_users
     where user_id = $1`,
    [pending.userId],
  );
  const admin = result.rows[0];
  if (!admin?.is_active || !admin.mfa_enabled || !admin.mfa_secret_encrypted) {
    return jsonError("Sign in again to continue.", 401);
  }

  const secret = decryptSecret(admin.mfa_secret_encrypted);
  const totpOk = verifyTotpCode(secret, parsed.data.code);
  const backupHash = hashToken(normalizeBackupCode(parsed.data.code));
  const backupIndex = admin.mfa_backup_code_hashes.indexOf(backupHash);

  if (!totpOk && backupIndex === -1) {
    await recordLoginAttempt(pending.email, ip, false);
    await writeAuthAudit(pending.userId, "mfa.failure", { ip });
    return jsonError("Invalid authenticator code", 401);
  }

  if (backupIndex !== -1) {
    const remaining = admin.mfa_backup_code_hashes.filter((_, index) => index !== backupIndex);
    await query(
      `update public.admin_users set mfa_backup_code_hashes = $2 where user_id = $1`,
      [pending.userId, remaining],
    );
  }

  await recordLoginAttempt(pending.email, ip, true);
  const store = await cookies();
  store.set(
    ADMIN_SESSION_COOKIE,
    await createAdminSession(pending.userId, pending.email),
    adminCookieOptions(ADMIN_SESSION_MAX_AGE),
  );
  store.set(ADMIN_MFA_COOKIE, "", adminCookieOptions(0));
  await writeAuthAudit(pending.userId, "login.success", { ip });

  return jsonOk({ ok: true });
}
