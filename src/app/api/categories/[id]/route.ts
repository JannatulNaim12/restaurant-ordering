import { Prisma } from "@prisma/client";
import { NextRequest } from "next/server";
import { errorResponse, forbidden, handleRouteError, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { categorySchema, slugify } from "@/lib/validation";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return forbidden();
    }

    const { id } = await context.params;
    const body = categorySchema.parse(await request.json());
    const prisma = getPrisma();
    const category = await prisma.category.update({
      where: { id },
      data: {
        name: body.name,
        slug: body.slug ? slugify(body.slug) : slugify(body.name),
        description: body.description || null,
        sortOrder: body.sortOrder,
        isActive: body.isActive,
      },
    });

    return ok({ category });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return forbidden();
    }

    const { id } = await context.params;
    const prisma = getPrisma();
    await prisma.category.delete({ where: { id } });

    return ok({ success: true });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2003"
    ) {
      return errorResponse(
        "Move or delete menu items in this category before deleting it.",
        409,
      );
    }

    return handleRouteError(error);
  }
}
