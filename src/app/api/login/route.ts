import connectionDB from "@/connectDB/connectionDB";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ACCESS_COOKIE,
  ACCESS_TTL_SECONDS,
  REFRESH_COOKIE,
  REFRESH_TTL_SECONDS,
  sessionCookieOptions,
  signAccessToken,
  signRefreshToken,
} from "@/lib/auth";
import { clientIp, readJson, serverError } from "@/lib/http";
import { hit, reset, tooManyRequests } from "@/lib/rateLimit";

// Same answer for an unknown email and a wrong password, so the form
// cannot be used to find out which emails have admin accounts.
const INVALID_LOGIN = { error: "Invalid email or password" };

// Compared against when the email is unknown, so both cases take the same
// time and response timing does not reveal which emails exist.
const DUMMY_HASH = "$2b$10$CwTycUXWue0Thq9StjUM0uJ8.ZsZWj4zK7Ih8Kq8l5G8dvlV5xYtW";

const LoginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  password: z.string().min(1).max(200),
});

export async function POST(request: Request) {
  if (!process.env.NEXT_ACCESS_TOKEN_SECRET || !process.env.NEXT_REFRESH_TOKEN_SECRET) {
    console.error("JWT secrets are not configured");
    return NextResponse.json({ message: "Server configuration error" }, { status: 500 });
  }

  const ipKey = `login-ip:${clientIp(request)}`;
  try {
    // Brute-force protection: 5 attempts per 15 minutes per IP.
    const ipLimit = await hit(ipKey, 5, 15 * 60);
    if (!ipLimit.ok) {
      return tooManyRequests(ipLimit, "Too many login attempts. Please wait and try again.");
    }

    const body = await readJson(request, LoginSchema, 2_000);
    if (!body.ok) return NextResponse.json(INVALID_LOGIN, { status: 401 });
    const { email, password } = body.data;

    // And 10 attempts per hour per account, from any IP.
    const accountKey = `login-account:${email}`;
    const accountLimit = await hit(accountKey, 10, 60 * 60);
    if (!accountLimit.ok) {
      return tooManyRequests(accountLimit, "Too many login attempts. Please wait and try again.");
    }

    await connectionDB();
    const user = await User.findOne({ email }).select("+password").lean<{ _id: unknown; password: string }>();
    const isPasswordValid = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);
    if (!user || !isPasswordValid) {
      return NextResponse.json(INVALID_LOGIN, { status: 401 });
    }

    await Promise.all([reset(ipKey), reset(accountKey)]);

    const userId = String(user._id);
    const response = NextResponse.json({ message: "Logged in successfully", status: 200 });
    // Both tokens live in httpOnly cookies: page scripts cannot read or steal them.
    response.cookies.set(
      ACCESS_COOKIE,
      await signAccessToken(userId),
      sessionCookieOptions(ACCESS_TTL_SECONDS)
    );
    response.cookies.set(
      REFRESH_COOKIE,
      await signRefreshToken(userId),
      sessionCookieOptions(REFRESH_TTL_SECONDS)
    );
    return response;
  } catch (error) {
    return serverError(error, "login");
  }
}
