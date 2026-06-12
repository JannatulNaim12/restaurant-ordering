import { compare } from "bcryptjs";
import { NextRequest } from "next/server";
import { AUTH_COOKIE, signSession } from "@/lib/auth";
import { errorResponse, handleRouteError, ok } from "@/lib/api";
import { getPrisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const body = loginSchema.parse(await request.json());
    const prisma = getPrisma();

    const user = await prisma.user.findUnique({
      where: { email: body.email.toLowerCase() },
    });

    if (!user || !(await compare(body.password, user.passwordHash))) {
      return errorResponse("Invalid email or password.", 401);
    }

    const sessionUser = {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    };

    const response = ok({ user: sessionUser });
    response.cookies.set(AUTH_COOKIE, await signSession(sessionUser), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    return handleRouteError(error);
  }
}
