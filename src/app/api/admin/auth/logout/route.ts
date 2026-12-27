import { cookies } from "next/headers";
import { jsonOk } from "@/lib/api/http";
import {
  ADMIN_MFA_COOKIE,
  ADMIN_SESSION_COOKIE,
  adminCookieOptions,
} from "@/lib/auth/cookies";
import { writeAuthAudit } from "@/lib/auth/login-guard";
import {
  getAdminSession,
  revokeCurrentSession,
} from "@/lib/auth/session";

export async function POST() {
  const session = await getAdminSession();
  await revokeCurrentSession();
  if (session) {
    await writeAuthAudit(session.userId, "logout", {});
  }

  const store = await cookies();
  store.set(ADMIN_SESSION_COOKIE, "", adminCookieOptions(0));
  store.set(ADMIN_MFA_COOKIE, "", adminCookieOptions(0));
  return jsonOk({ ok: true });
}
