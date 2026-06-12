import { hash } from "bcryptjs";
import { NextRequest } from "next/server";
import { AUTH_COOKIE, signSession } from "@/lib/auth";
import { errorResponse, handleRouteError, ok } from "@/lib/api";
import { getPrisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validation";

export async function POST(request: NextRequest) {
  try {
    const body = registerSchema.parse(await request.json());
    const prisma = getPrisma();
    const email = body.email.toLowerCase();

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return errorResponse("An account already exists for that email.", 409);
    }

    const passwordHash = await hash(body.password, 12);
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name: `${body.firstName} ${body.lastName}`,
        phone: body.phone,
        role: "CUSTOMER",
        customer: {
          create: {
            firstName: body.firstName,
            lastName: body.lastName,
            phone: body.phone,
          },
        },
      },
    });

    const sessionUser = {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    };

    const response = ok({ user: sessionUser }, { status: 201 });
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
