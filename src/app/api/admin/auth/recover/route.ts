import { jsonError, jsonOk } from "@/lib/api/http";
import { hashPassword } from "@/lib/auth/password";
import {
  getRequestIp,
  isLoginThrottled,
  recordLoginAttempt,
  writeAuthAudit,
} from "@/lib/auth/login-guard";
import { hashToken } from "@/lib/auth/secret-box";
import { revokeUserSessions } from "@/lib/auth/session";
import { normalizeBackupCode } from "@/lib/auth/totp";
import { query } from "@/lib/db";
import { adminRecoverSchema } from "@/lib/validation/auth";

export async function POST(request: Request) {
  const parsed = adminRecoverSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return jsonError("Enter a valid email, backup code, and strong password.", 400);
  }

  const ip = getRequestIp(request);
  if (await isLoginThrottled(parsed.data.email, ip)) {
    await writeAuthAudit(null, "recover.throttled", { ip });
    return jsonError("Too many login attempts. Try again later.", 429);
  }

  const result = await query<{
    user_id: string;
    mfa_enabled: boolean;
    is_active: boolean;
    mfa_backup_code_hashes: string[];
  }>(
    `select user_id, mfa_enabled, is_active, mfa_backup_code_hashes
     from public.admin_users
     where lower(email) = lower($1)`,
    [parsed.data.email],
  );
  const admin = result.rows[0];
  const backupHash = hashToken(normalizeBackupCode(parsed.data.backupCode));
  const backupIndex = admin?.mfa_backup_code_hashes.indexOf(backupHash) ?? -1;

  if (!admin?.is_active || !admin.mfa_enabled || backupIndex === -1) {
    await recordLoginAttempt(parsed.data.email, ip, false);
    await writeAuthAudit(admin?.user_id ?? null, "recover.failure", { ip });
    return jsonError("Could not reset that password.", 401);
  }

  const remaining = admin.mfa_backup_code_hashes.filter((_, index) => index !== backupIndex);
  await query(`update auth.users set encrypted_password = $2 where id = $1`, [
    admin.user_id,
    await hashPassword(parsed.data.password),
  ]);
  await query(
    `update public.admin_users set mfa_backup_code_hashes = $2 where user_id = $1`,
    [admin.user_id, remaining],
  );
  await revokeUserSessions(admin.user_id);
  await recordLoginAttempt(parsed.data.email, ip, true);
  await writeAuthAudit(admin.user_id, "recover.success", { ip });

  return jsonOk({ ok: true });
}
