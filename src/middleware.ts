import { NextRequest, NextResponse } from "next/server";
import {
  ACCESS_COOKIE,
  ACCESS_TTL_SECONDS,
  REFRESH_COOKIE,
  checkSession,
  sessionCookieOptions,
} from "@/lib/auth";

const isRead = (method: string) => method === "GET" || method === "HEAD" || method === "OPTIONS";

/**
 * Which requests need a signed-in admin. The public site renders its pages
 * on the server and never calls these APIs, so everything is admin-only
 * except login/logout, the public contact form (POST) and eSewa checkout.
 */
function needsAdmin(req: NextRequest): boolean {
  const { pathname } = req.nextUrl;
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return true;
  if (!pathname.startsWith("/api/")) return false;
  if (pathname === "/api/login" || pathname === "/api/logout") return false;
  if (pathname === "/api/initiate-payment") return false;
  if (pathname === "/api/contact") return req.method.toUpperCase() !== "POST";
  return true;
}

/**
 * Cross-site request protection on top of SameSite=Strict cookies: a
 * browser always sends Origin (or Referer) with a cross-site write, so any
 * write whose Origin/Referer belongs to another site is refused.
 */
function isCrossSiteWrite(req: NextRequest): boolean {
  if (isRead(req.method.toUpperCase())) return false;
  const source = req.headers.get("origin") || req.headers.get("referer");
  if (!source) return false;
  try {
    return new URL(source).host !== req.nextUrl.host;
  } catch {
    return true;
  }
}

// Best-effort burst limit per IP for all API routes, kept in memory per edge
// instance. Sensitive routes (login, contact, uploads, payments) also have a
// shared MongoDB-backed limit in the route itself.
const API_LIMIT = 240;
const API_WINDOW_MS = 60_000;
const hits = new Map<string, { count: number; reset: number }>();

function overApiLimit(req: NextRequest): number | null {
  const ip =
    req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const now = Date.now();
  if (hits.size > 5000) {
    for (const [key, value] of hits) if (value.reset < now) hits.delete(key);
  }
  const entry = hits.get(ip);
  if (!entry || entry.reset < now) {
    hits.set(ip, { count: 1, reset: now + API_WINDOW_MS });
    return null;
  }
  entry.count += 1;
  return entry.count > API_LIMIT ? Math.ceil((entry.reset - now) / 1000) : null;
}

export async function middleware(req: NextRequest) {
  const isApi = req.nextUrl.pathname.startsWith("/api/");

  if (isApi) {
    if (isCrossSiteWrite(req)) {
      return NextResponse.json({ error: "Cross-site request blocked." }, { status: 403 });
    }
    const retryAfter = overApiLimit(req);
    if (retryAfter !== null) {
      return NextResponse.json(
        { error: "Too many requests. Please slow down." },
        { status: 429, headers: { "Retry-After": String(retryAfter) } }
      );
    }
  }

  if (!needsAdmin(req)) return NextResponse.next();

  const session = await checkSession((name) => req.cookies.get(name)?.value);
  if (!session.ok) {
    if (isApi) {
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
  matcher: ["/admin/:path*", "/api/:path*"],
};
