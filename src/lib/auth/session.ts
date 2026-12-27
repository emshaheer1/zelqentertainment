import "server-only";
import { randomBytes, randomUUID } from "node:crypto";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { query } from "@/lib/db";
import { hashToken } from "@/lib/auth/secret-box";
import {
  ADMIN_MFA_COOKIE,
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE,
} from "@/lib/auth/cookies";
import {
  encodeSigned,
  readMfaToken,
  readSessionToken,
  splitSessionId,
} from "@/lib/auth/session-token";

export { ADMIN_MFA_COOKIE, ADMIN_SESSION_COOKIE };
export { createMfaToken, readMfaToken, readSessionToken } from "@/lib/auth/session-token";

export async function createAdminSession(userId: string, email: string) {
  const sid = randomUUID();
  const tokenId = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + ADMIN_SESSION_MAX_AGE * 1000);
  await query(
    `insert into public.admin_sessions (id, user_id, token_hash, expires_at)
     values ($1, $2, $3, $4)`,
    [sid, userId, hashToken(tokenId), expiresAt.toISOString()],
  );
  return encodeSigned({
    sid: `${sid}.${tokenId}`,
    userId,
    email,
    exp: expiresAt.getTime(),
  });
}

export async function getAdminSession() {
  await io();
  const store = await cookies();
  const payload = readSessionToken(store.get(ADMIN_SESSION_COOKIE)?.value);
  if (!payload) {
    return null;
  }
  const parts = splitSessionId(payload.sid);
  if (!parts) {
    return null;
  }
  const result = await query<{
    id: string;
    user_id: string;
    token_hash: string;
    expires_at: string;
    revoked_at: string | null;
  }>(
    `select id, user_id, token_hash, expires_at, revoked_at
     from public.admin_sessions
     where id = $1`,
    [parts.id],
  );
  const session = result.rows[0];
  if (
    !session ||
    session.user_id !== payload.userId ||
    session.revoked_at ||
    new Date(session.expires_at).getTime() < Date.now() ||
    session.token_hash !== hashToken(parts.tokenId)
  ) {
    return null;
  }
  await query(
    `update public.admin_sessions set last_seen_at = now() where id = $1`,
    [parts.id],
  );
  return payload;
}

export async function getPendingMfa() {
  await io();
  const store = await cookies();
  return readMfaToken(store.get(ADMIN_MFA_COOKIE)?.value);
}

export async function revokeCurrentSession() {
  const store = await cookies();
  const payload = readSessionToken(store.get(ADMIN_SESSION_COOKIE)?.value);
  if (!payload) {
    return;
  }
  const parts = splitSessionId(payload.sid);
  if (!parts) {
    return;
  }
  await query(
    `update public.admin_sessions
     set revoked_at = now()
     where id = $1 and revoked_at is null`,
    [parts.id],
  );
}

export async function revokeUserSessions(userId: string) {
  await query(
    `update public.admin_sessions
     set revoked_at = now()
     where user_id = $1 and revoked_at is null`,
    [userId],
  );
}
