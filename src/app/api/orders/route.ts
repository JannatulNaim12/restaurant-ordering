import { Prisma } from "@prisma/client";
import { NextRequest } from "next/server";
import { errorResponse, handleRouteError, ok } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";
import { orderInclude, serializeOrder } from "@/lib/serializers";
import { orderSchema } from "@/lib/validation";

async function createOrderNumber(tx: Prisma.TransactionClient) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const suffix = Math.floor(100000 + Math.random() * 900000);
    const orderNumber = `FTK-${suffix}`;
    const existing = await tx.order.findUnique({ where: { orderNumber } });
    if (!existing) {
      return orderNumber;
    }
  }

  return `FTK-${Date.now()}`;
}

export async function POST(request: NextRequest) {
  try {
    const body = orderSchema.parse(await request.json());
    if (body.orderType === "DELIVERY" && !body.address) {
      return errorResponse("Delivery orders require an address.", 422);
    }

    const prisma = getPrisma();
    const session = await getSession();
    const [settings, user] = await Promise.all([
      prisma.restaurantSettings.findFirst({ orderBy: { createdAt: "asc" } }),
      session
        ? prisma.user.findUnique({
            where: { id: session.id },
            include: { customer: true },
          })
        : null,
    ]);

    if (settings && !settings.isOrderingEnabled) {
      return errorResponse("Online ordering is temporarily unavailable.", 503);
    }

    const menuItems = await prisma.menuItem.findMany({
      where: {
        id: { in: body.items.map((item) => item.menuItemId) },
        isAvailable: true,
      },
    });
    const menuById = new Map(menuItems.map((item) => [item.id, item]));

    const lineItems = body.items.map((item) => {
      const menuItem = menuById.get(item.menuItemId);
      if (!menuItem) {
        throw new Error("One or more items are no longer available.");
      }

      const lineTotal = menuItem.price.mul(item.quantity).toDecimalPlaces(2);
      return {
        menuItem,
        quantity: item.quantity,
        specialInstructions: item.specialInstructions || null,
        lineTotal,
      };
    });

    const subtotal = lineItems
      .reduce(
        (sum, item) => sum.plus(item.lineTotal),
        new Prisma.Decimal("0"),
      )
      .toDecimalPlaces(2);
    const minimumOrder = settings?.minimumOrder ?? new Prisma.Decimal("0");
    if (subtotal.lessThan(minimumOrder)) {
      return errorResponse(
        `Minimum order subtotal is $${minimumOrder.toFixed(2)}.`,
        422,
      );
    }

    const taxRate = settings?.taxRate ?? new Prisma.Decimal("0.0825");
    const tax = subtotal.mul(taxRate).toDecimalPlaces(2);
    const deliveryFee =
      body.orderType === "DELIVERY"
        ? settings?.deliveryFee ?? new Prisma.Decimal("0")
        : new Prisma.Decimal("0");
    const total = subtotal.plus(tax).plus(deliveryFee).toDecimalPlaces(2);

    const order = await prisma.$transaction(async (tx) => {
      const address =
        body.orderType === "DELIVERY" && body.address
          ? await tx.address.create({
              data: {
                customerId: user?.customer?.id ?? null,
                line1: body.address.line1,
                line2: body.address.line2 || null,
                city: body.address.city,
                state: body.address.state,
                postalCode: body.address.postalCode,
                deliveryNotes: body.address.deliveryNotes || null,
              },
            })
          : null;

      return tx.order.create({
        data: {
          orderNumber: await createOrderNumber(tx),
          customerId: user?.customer?.id ?? null,
          addressId: address?.id ?? null,
          createdByUserId: user?.id ?? null,
          orderType: body.orderType,
          status: "PENDING",
          subtotal,
          tax,
          deliveryFee,
          total,
          customerName: body.customer.name,
          customerEmail: body.customer.email.toLowerCase(),
          customerPhone: body.customer.phone,
          notes: body.notes || null,
          items: {
            create: lineItems.map((item) => ({
              menuItemId: item.menuItem.id,
              itemName: item.menuItem.name,
              unitPrice: item.menuItem.price,
              quantity: item.quantity,
              specialInstructions: item.specialInstructions,
              lineTotal: item.lineTotal,
            })),
          },
          statusHistory: {
            create: {
              status: "PENDING",
              note: "Order placed online.",
              changedByUserId: user?.id ?? null,
            },
          },
          payment: {
            create: {
              method: body.paymentMethod,
              status: body.paymentMethod === "DEMO_CARD" ? "PAID" : "PENDING",
              amount: total,
              providerReference:
                body.paymentMethod === "DEMO_CARD"
                  ? `DEMO-${Date.now()}`
                  : null,
              paidAt: body.paymentMethod === "DEMO_CARD" ? new Date() : null,
            },
          },
        },
        include: orderInclude,
      });
    });

    return ok({ order: serializeOrder(order) }, { status: 201 });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "One or more items are no longer available."
    ) {
      return errorResponse(error.message, 409);
    }

    return handleRouteError(error);
  }
}
