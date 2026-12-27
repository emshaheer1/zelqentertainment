import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ADMIN_SESSION_COOKIE } from "@/lib/auth/cookies";
import { readSessionToken } from "@/lib/auth/session-token";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const session = readSessionToken(
    request.cookies.get(ADMIN_SESSION_COOKIE)?.value,
  );
  const isLogin = pathname === "/admin/login";

  if (!session && pathname.startsWith("/admin") && !isLogin) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
