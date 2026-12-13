// Admin session handling shared by the middleware and the API routes.
// Uses `jose`, which runs in both the Edge (middleware) and Node runtimes.
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";

export const ACCESS_COOKIE = "accessToken";
export const REFRESH_COOKIE = "refreshToken";
export const ACCESS_TTL_SECONDS = 15 * 60;
export const REFRESH_TTL_SECONDS = 7 * 24 * 60 * 60;

const encode = (secret: string) => new TextEncoder().encode(secret);

async function verify(token: string | undefined, secret: string | undefined) {
  if (!token || !secret) return null;
  try {
    const { payload } = await jwtVerify(token, encode(secret), { algorithms: ["HS256"] });
    return payload;
  } catch {
    return null;
  }
}

async function sign(userId: string, secret: string, ttlSeconds: number) {
  return new SignJWT({ _id: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${ttlSeconds}s`)
    .sign(encode(secret));
}

export function signAccessToken(userId: string) {
  return sign(userId, process.env.NEXT_ACCESS_TOKEN_SECRET!, ACCESS_TTL_SECONDS);
}

export function signRefreshToken(userId: string) {
  return sign(userId, process.env.NEXT_REFRESH_TOKEN_SECRET!, REFRESH_TTL_SECONDS);
}

/** Cookie settings for both tokens: unreadable by page scripts, same-site only. */
export function sessionCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/",
    maxAge,
  };
}

/**
 * A request is signed in when it carries a valid access token, or a valid
 * refresh token (in which case a fresh access token is returned so the
 * caller can set it). Forged, malformed or expired tokens are rejected.
 */
export async function checkSession(
  getCookie: (name: string) => string | undefined
): Promise<{ ok: boolean; userId?: string; refreshedAccessToken?: string }> {
  const access = await verify(getCookie(ACCESS_COOKIE), process.env.NEXT_ACCESS_TOKEN_SECRET);
  if (access?._id) return { ok: true, userId: String(access._id) };
  const refresh = await verify(getCookie(REFRESH_COOKIE), process.env.NEXT_REFRESH_TOKEN_SECRET);
  if (!refresh?._id) return { ok: false };
  const userId = String(refresh._id);
  return { ok: true, userId, refreshedAccessToken: await signAccessToken(userId) };
}

/**
 * Guard for API route handlers: returns a 401 response when the caller is
 * not a signed-in admin, or null when the request may proceed. The
 * middleware checks the same thing first; this is the second line of defence.
 */
export async function requireAdmin(): Promise<Response | null> {
  const store = await cookies();
  const session = await checkSession((name) => store.get(name)?.value);
  if (session.ok) return null;
  return Response.json({ message: "Unauthorized", error: "Please log in again." }, { status: 401 });
}

/** Like requireAdmin, but also returns who is signed in (for audit fields). */
export async function getAdmin(): Promise<{ userId: string } | { response: Response }> {
  const store = await cookies();
  const session = await checkSession((name) => store.get(name)?.value);
  if (session.ok && session.userId) return { userId: session.userId };
  return {
    response: Response.json({ message: "Unauthorized", error: "Please log in again." }, { status: 401 }),
  };
}
