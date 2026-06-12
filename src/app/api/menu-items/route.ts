import { Prisma } from "@prisma/client";
import { NextRequest } from "next/server";
import { forbidden, handleRouteError, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { menuItemInclude, serializeMenuItem } from "@/lib/serializers";
import { menuItemSchema, slugify } from "@/lib/validation";

export async function GET(request: NextRequest) {
  try {
    const prisma = getPrisma();
    const searchParams = request.nextUrl.searchParams;
    const category = searchParams.get("category");
    const search = searchParams.get("search");
    const featured = searchParams.get("featured");
    const available = searchParams.get("available");

    const where: Prisma.MenuItemWhereInput = {};
    if (category && category !== "all") {
      where.category = { slug: category };
    }
    if (featured === "true") {
      where.isFeatured = true;
    }
    if (available === "true") {
      where.isAvailable = true;
    }
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const items = await prisma.menuItem.findMany({
      where,
      include: menuItemInclude,
      orderBy: [{ isFeatured: "desc" }, { name: "asc" }],
    });

    return ok({ items: items.map(serializeMenuItem) });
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

    const body = menuItemSchema.parse(await request.json());
    const prisma = getPrisma();
    const item = await prisma.$transaction(async (tx) => {
      const created = await tx.menuItem.create({
        data: {
          categoryId: body.categoryId,
          name: body.name,
          slug: body.slug ? slugify(body.slug) : slugify(body.name),
          description: body.description,
          price: new Prisma.Decimal(body.price),
          calories: body.calories ?? null,
          prepMinutes: body.prepMinutes,
          isFeatured: body.isFeatured,
          isAvailable: body.isAvailable,
          images: {
            create: body.imageUrls.map((imageUrl, index) => ({
              imageUrl,
              altText: body.name,
              sortOrder: index + 1,
            })),
          },
        },
      });

      for (const name of body.ingredientNames) {
        const ingredient = await tx.ingredient.upsert({
          where: { name },
          update: {},
          create: { name },
        });
        await tx.menuItemIngredient.create({
          data: { menuItemId: created.id, ingredientId: ingredient.id },
        });
      }

      return tx.menuItem.findUniqueOrThrow({
        where: { id: created.id },
        include: menuItemInclude,
      });
    });

    return ok({ item: serializeMenuItem(item) }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
