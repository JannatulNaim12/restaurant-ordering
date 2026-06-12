import { Prisma, RestaurantSettings } from "@prisma/client";
import { toNumber } from "./money";

export const menuItemInclude = {
  category: true,
  images: { orderBy: { sortOrder: "asc" } },
  ingredients: { include: { ingredient: true } },
} satisfies Prisma.MenuItemInclude;

export type MenuItemWithDetails = Prisma.MenuItemGetPayload<{
  include: typeof menuItemInclude;
}>;

export const orderInclude = {
  address: true,
  items: true,
  payment: true,
  statusHistory: {
    orderBy: { createdAt: "asc" },
    include: { changedByUser: { select: { name: true, email: true } } },
  },
} satisfies Prisma.OrderInclude;

export type OrderWithDetails = Prisma.OrderGetPayload<{
  include: typeof orderInclude;
}>;

export function serializeMenuItem(item: MenuItemWithDetails) {
  return {
    id: item.id,
    categoryId: item.categoryId,
    category: item.category,
    name: item.name,
    slug: item.slug,
    description: item.description,
    price: toNumber(item.price),
    calories: item.calories,
    prepMinutes: item.prepMinutes,
    isFeatured: item.isFeatured,
    isAvailable: item.isAvailable,
    images: item.images,
    ingredients: item.ingredients.map((row) => ({
      id: row.ingredient.id,
      name: row.ingredient.name,
      allergen: row.ingredient.allergen,
      quantityNote: row.quantityNote,
    })),
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  };
}

export function serializeOrder(order: OrderWithDetails) {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    customerId: order.customerId,
    orderType: order.orderType,
    status: order.status,
    subtotal: toNumber(order.subtotal),
    tax: toNumber(order.tax),
    deliveryFee: toNumber(order.deliveryFee),
    total: toNumber(order.total),
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    customerPhone: order.customerPhone,
    notes: order.notes,
    address: order.address,
    items: order.items.map((item) => ({
      ...item,
      unitPrice: toNumber(item.unitPrice),
      lineTotal: toNumber(item.lineTotal),
    })),
    payment: order.payment
      ? {
          ...order.payment,
          amount: toNumber(order.payment.amount),
          paidAt: order.payment.paidAt?.toISOString() ?? null,
          createdAt: order.payment.createdAt.toISOString(),
          updatedAt: order.payment.updatedAt.toISOString(),
        }
      : null,
    statusHistory: order.statusHistory.map((history) => ({
      ...history,
      createdAt: history.createdAt.toISOString(),
    })),
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
  };
}

export function serializeSettings(settings: RestaurantSettings | null) {
  if (!settings) {
    return null;
  }

  return {
    ...settings,
    taxRate: toNumber(settings.taxRate),
    deliveryFee: toNumber(settings.deliveryFee),
    minimumOrder: toNumber(settings.minimumOrder),
    createdAt: settings.createdAt.toISOString(),
    updatedAt: settings.updatedAt.toISOString(),
  };
}
