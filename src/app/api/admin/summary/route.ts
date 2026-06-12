import { forbidden, handleRouteError, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { toNumber } from "@/lib/money";
import { orderInclude, serializeOrder } from "@/lib/serializers";

export async function GET() {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return forbidden();
    }

    const prisma = getPrisma();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [allOrders, todayOrders, pendingOrders, menuItemCount, recentOrders] =
      await Promise.all([
        prisma.order.aggregate({
          where: { status: { not: "CANCELLED" } },
          _count: { _all: true },
          _sum: { total: true },
        }),
        prisma.order.aggregate({
          where: {
            createdAt: { gte: today },
            status: { not: "CANCELLED" },
          },
          _count: { _all: true },
          _sum: { total: true },
        }),
        prisma.order.count({
          where: {
            status: { in: ["PENDING", "CONFIRMED", "PREPARING", "READY"] },
          },
        }),
        prisma.menuItem.count(),
        prisma.order.findMany({
          include: orderInclude,
          orderBy: { createdAt: "desc" },
          take: 5,
        }),
      ]);

    return ok({
      summary: {
        orderCount: allOrders._count._all,
        revenue: toNumber(allOrders._sum.total),
        todayOrderCount: todayOrders._count._all,
        todayRevenue: toNumber(todayOrders._sum.total),
        pendingOrders,
        menuItemCount,
        recentOrders: recentOrders.map(serializeOrder),
      },
    });
  } catch (error) {
    return handleRouteError(error);
  }
}
