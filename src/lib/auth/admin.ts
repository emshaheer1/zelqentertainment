import "server-only";
import { cache } from "react";
import { query } from "@/lib/db";
import { getAdminSession } from "@/lib/auth/session";

export const requireAdmin = cache(async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) {
    return null;
  }

  const result = await query<{
    user_id: string;
    email: string;
    role: string;
    is_active: boolean;
    mfa_enabled: boolean;
  }>(
    `select user_id, email, role, is_active, mfa_enabled
     from public.admin_users
     where user_id = $1`,
    [session.userId],
  );

  const admin = result.rows[0];
  if (!admin || !admin.is_active || !admin.mfa_enabled) {
    return null;
  }
  return admin;
});
