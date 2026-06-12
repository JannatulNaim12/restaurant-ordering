import { NextRequest } from "next/server";
import { forbidden, handleRouteError, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { categorySchema, slugify } from "@/lib/validation";

export async function GET() {
  try {
    const prisma = getPrisma();
    const categories = await prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { _count: { select: { menuItems: true } } },
    });

    return ok({ categories });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return forbidden();
    }

    const body = categorySchema.parse(await request.json());
    const prisma = getPrisma();
    const category = await prisma.category.create({
      data: {
        name: body.name,
        slug: body.slug ? slugify(body.slug) : slugify(body.name),
        description: body.description || null,
        sortOrder: body.sortOrder,
        isActive: body.isActive,
      },
    });

    return ok({ category }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
