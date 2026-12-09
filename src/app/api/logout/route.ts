import { NextResponse } from "next/server";
import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/lib/auth";

// The session cookies are httpOnly, so only the server can clear them.
export async function POST() {
  const response = NextResponse.json({ message: "Logged out" });
  response.cookies.delete(ACCESS_COOKIE);
  response.cookies.delete(REFRESH_COOKIE);
  return response;
}
