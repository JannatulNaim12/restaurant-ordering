import { forbidden, handleRouteError, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { orderInclude, serializeOrder } from "@/lib/serializers";

export async function GET() {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return forbidden();
    }

    const prisma = getPrisma();
    const orders = await prisma.order.findMany({
      include: orderInclude,
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return ok({ orders: orders.map(serializeOrder) });
  } catch (error) {
    return handleRouteError(error);
  }
}
