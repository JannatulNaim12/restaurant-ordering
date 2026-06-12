import { NextRequest } from "next/server";
import { errorResponse, forbidden, handleRouteError, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { orderInclude, serializeOrder } from "@/lib/serializers";
import { orderStatusSchema } from "@/lib/validation";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const prisma = getPrisma();
    const order = await prisma.order.findFirst({
      where: { OR: [{ id }, { orderNumber: id.toUpperCase() }] },
      include: orderInclude,
    });

    if (!order) {
      return errorResponse("Order not found.", 404);
    }

    return ok({ order: serializeOrder(order) });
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
    const body = orderStatusSchema.parse(await request.json());
    const prisma = getPrisma();
    const order = await prisma.$transaction(async (tx) => {
      await tx.orderStatusHistory.create({
        data: {
          orderId: id,
          status: body.status,
          note: body.note || null,
          changedByUserId: admin.id,
        },
      });

      return tx.order.update({
        where: { id },
        data: { status: body.status },
        include: orderInclude,
      });
    });

    return ok({ order: serializeOrder(order) });
  } catch (error) {
    return handleRouteError(error);
  }
}
