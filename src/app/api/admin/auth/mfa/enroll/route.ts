import { jsonError, jsonOk } from "@/lib/api/http";
import { encryptSecret } from "@/lib/auth/secret-box";
import { getPendingMfa } from "@/lib/auth/session";
import { buildOtpAuthUrl, generateTotpSecret } from "@/lib/auth/totp";
import { query } from "@/lib/db";

export async function POST() {
  const pending = await getPendingMfa();
  if (!pending || pending.purpose !== "enroll") {
    return jsonError("Sign in again to set up multi-factor authentication.", 401);
  }

  const secret = generateTotpSecret();
  await query(
    `update public.admin_users
     set mfa_pending_secret_encrypted = $2
     where user_id = $1 and mfa_enabled = false`,
    [pending.userId, encryptSecret(secret)],
  );

  return jsonOk({
    secret,
    otpauthUrl: buildOtpAuthUrl(pending.email, secret),
  });
}
