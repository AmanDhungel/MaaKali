import connectionDB from "@/connectDB/connectionDB";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import {
  ACCESS_COOKIE,
  ACCESS_TTL_SECONDS,
  REFRESH_COOKIE,
  REFRESH_TTL_SECONDS,
  sessionCookieOptions,
  signAccessToken,
  signRefreshToken,
} from "@/lib/auth";

// Same answer for an unknown email and a wrong password, so the form
// cannot be used to find out which emails have admin accounts.
const INVALID_LOGIN = { error: "Invalid email or password" };

export async function POST(request: Request) {
  if (!process.env.NEXT_ACCESS_TOKEN_SECRET || !process.env.NEXT_REFRESH_TOKEN_SECRET) {
    console.error("JWT secrets are not configured");
    return NextResponse.json({ message: "Server configuration error" }, { status: 500 });
  }

  try {
    await connectionDB();
    const { email, password } = await request.json();
    if (typeof email !== "string" || typeof password !== "string") {
      return NextResponse.json(INVALID_LOGIN, { status: 401 });
    }

    const user = await User.findOne({ email });
    const isPasswordValid = user ? await bcrypt.compare(password, user.password) : false;
    if (!user || !isPasswordValid) {
      return NextResponse.json(INVALID_LOGIN, { status: 401 });
    }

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
    console.error("error from login", error);
    return NextResponse.json({ message: "Something went wrong" }, { status: 500 });
  }
}
