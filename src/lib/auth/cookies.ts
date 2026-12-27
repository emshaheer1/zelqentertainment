export const ADMIN_SESSION_COOKIE = "zelq_admin_session";
export const ADMIN_MFA_COOKIE = "zelq_admin_mfa";
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 12;
export const ADMIN_MFA_MAX_AGE = 60 * 10;

export function adminCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  };
}
