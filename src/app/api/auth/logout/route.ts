import { AUTH_COOKIE } from "@/lib/auth";
import { ok } from "@/lib/api";

export async function POST() {
  const response = ok({ success: true });
  response.cookies.set(AUTH_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });

  return response;
}
