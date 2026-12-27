import { cookies } from "next/headers";
import { jsonError, jsonOk } from "@/lib/api/http";
import {
  ADMIN_MFA_COOKIE,
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE,
  adminCookieOptions,
} from "@/lib/auth/cookies";
import { writeAuthAudit } from "@/lib/auth/login-guard";
import { decryptSecret, hashToken } from "@/lib/auth/secret-box";
import { createAdminSession, getPendingMfa } from "@/lib/auth/session";
import { generateBackupCodes, normalizeBackupCode, verifyTotpCode } from "@/lib/auth/totp";
import { query } from "@/lib/db";
import { adminMfaCodeSchema } from "@/lib/validation/auth";

export async function POST(request: Request) {
  const pending = await getPendingMfa();
  if (!pending || pending.purpose !== "enroll") {
    return jsonError("Sign in again to set up multi-factor authentication.", 401);
  }

  const parsed = adminMfaCodeSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return jsonError("Enter the 6-digit authenticator code.", 400);
  }

  const result = await query<{
    mfa_pending_secret_encrypted: string | null;
    mfa_enabled: boolean;
    is_active: boolean;
  }>(
    `select mfa_pending_secret_encrypted, mfa_enabled, is_active
     from public.admin_users
     where user_id = $1`,
    [pending.userId],
  );
  const admin = result.rows[0];
  if (!admin?.is_active || admin.mfa_enabled || !admin.mfa_pending_secret_encrypted) {
    return jsonError("Sign in again to set up multi-factor authentication.", 401);
  }

  const secret = decryptSecret(admin.mfa_pending_secret_encrypted);
  if (!verifyTotpCode(secret, parsed.data.code)) {
    await writeAuthAudit(pending.userId, "mfa.enroll_failure", {});
    return jsonError("Invalid authenticator code", 401);
  }

  const backupCodes = generateBackupCodes();
  await query(
    `update public.admin_users
     set mfa_enabled = true,
         mfa_secret_encrypted = mfa_pending_secret_encrypted,
         mfa_pending_secret_encrypted = null,
         mfa_backup_code_hashes = $2
     where user_id = $1`,
    [pending.userId, backupCodes.map((code) => hashToken(normalizeBackupCode(code)))],
  );

  const store = await cookies();
  store.set(
    ADMIN_SESSION_COOKIE,
    await createAdminSession(pending.userId, pending.email),
    adminCookieOptions(ADMIN_SESSION_MAX_AGE),
  );
  store.set(ADMIN_MFA_COOKIE, "", adminCookieOptions(0));
  await writeAuthAudit(pending.userId, "mfa.enrolled", {});

  return jsonOk({ ok: true, backupCodes });
}
