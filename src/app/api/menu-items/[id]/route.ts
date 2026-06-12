import { Prisma } from "@prisma/client";
import { NextRequest } from "next/server";
import { errorResponse, forbidden, handleRouteError, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { menuItemInclude, serializeMenuItem } from "@/lib/serializers";
import { menuItemSchema, slugify } from "@/lib/validation";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const prisma = getPrisma();
    const item = await prisma.menuItem.findFirst({
      where: { OR: [{ id }, { slug: id }] },
      include: menuItemInclude,
    });

    if (!item) {
      return errorResponse("Menu item not found.", 404);
    }

    return ok({ item: serializeMenuItem(item) });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return forbidden();
    }

    const { id } = await context.params;
    const body = menuItemSchema.parse(await request.json());
    const prisma = getPrisma();
    const item = await prisma.$transaction(async (tx) => {
      const updated = await tx.menuItem.update({
        where: { id },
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
        },
      });

      await tx.menuItemImage.deleteMany({ where: { menuItemId: updated.id } });
      if (body.imageUrls.length > 0) {
        await tx.menuItemImage.createMany({
          data: body.imageUrls.map((imageUrl, index) => ({
            menuItemId: updated.id,
            imageUrl,
            altText: body.name,
            sortOrder: index + 1,
          })),
        });
      }

      await tx.menuItemIngredient.deleteMany({
        where: { menuItemId: updated.id },
      });
      for (const name of body.ingredientNames) {
        const ingredient = await tx.ingredient.upsert({
          where: { name },
          update: {},
          create: { name },
        });
        await tx.menuItemIngredient.create({
          data: { menuItemId: updated.id, ingredientId: ingredient.id },
        });
      }

      return tx.menuItem.findUniqueOrThrow({
        where: { id: updated.id },
        include: menuItemInclude,
      });
    });

    return ok({ item: serializeMenuItem(item) });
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
    await prisma.menuItem.delete({ where: { id } });

    return ok({ success: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
