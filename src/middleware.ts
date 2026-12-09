import { NextRequest, NextResponse } from "next/server";
import {
  ACCESS_COOKIE,
  ACCESS_TTL_SECONDS,
  REFRESH_COOKIE,
  checkSession,
  sessionCookieOptions,
} from "@/lib/auth";

/**
 * Which requests need a signed-in admin:
 * - every /admin page
 * - creating, editing or deleting products and blog posts (reads stay public)
 * - reading, updating or deleting contact-form messages (sending one stays public)
 */
function needsAdmin(req: NextRequest): boolean {
  const { pathname } = req.nextUrl;
  const method = req.method.toUpperCase();
  const isRead = method === "GET" || method === "HEAD";

  if (pathname === "/admin" || pathname.startsWith("/admin/")) return true;
  if (/^\/api\/(product|blog)(\/|$)/.test(pathname)) return !isRead;
  if (pathname === "/api/contact") return method !== "POST";
  if (pathname.startsWith("/api/contact/")) return true;
  return false;
}

export async function middleware(req: NextRequest) {
  if (!needsAdmin(req)) return NextResponse.next();

  const session = await checkSession((name) => req.cookies.get(name)?.value);

  if (!session.ok) {
    if (req.nextUrl.pathname.startsWith("/api/")) {
      return NextResponse.json(
        { message: "Unauthorized", error: "Please log in again." },
        { status: 401 }
      );
    }
    const response = NextResponse.redirect(new URL("/login", req.url));
    response.cookies.delete(ACCESS_COOKIE);
    response.cookies.delete(REFRESH_COOKIE);
    return response;
  }

  const response = NextResponse.next();
  // Signed in with only the refresh token: hand out a fresh access token.
  if (session.refreshedAccessToken) {
    response.cookies.set(
      ACCESS_COOKIE,
      session.refreshedAccessToken,
      sessionCookieOptions(ACCESS_TTL_SECONDS)
    );
  }
  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/api/product/:path*", "/api/blog/:path*", "/api/contact/:path*"],
};
