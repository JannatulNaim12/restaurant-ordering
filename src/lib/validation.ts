import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const registerSchema = z.object({
  firstName: z.string().min(1).max(80),
  lastName: z.string().min(1).max(80),
  email: z.string().email(),
  phone: z.string().min(7).max(30),
  password: z.string().min(8).max(120),
});

export const categorySchema = z.object({
  name: z.string().min(2).max(80),
  slug: z.string().min(2).max(90).optional().or(z.literal("")),
  description: z.string().max(240).optional().or(z.literal("")),
  sortOrder: z.coerce.number().int().min(0).default(0),
  isActive: z.coerce.boolean().default(true),
});

export const menuItemSchema = z.object({
  categoryId: z.string().min(1),
  name: z.string().min(2).max(120),
  slug: z.string().min(2).max(140).optional().or(z.literal("")),
  description: z.string().min(8).max(600),
  price: z.coerce.number().positive().max(9999),
  calories: z.coerce.number().int().positive().max(5000).nullable().optional(),
  prepMinutes: z.coerce.number().int().min(1).max(180).default(15),
  isFeatured: z.coerce.boolean().default(false),
  isAvailable: z.coerce.boolean().default(true),
  imageUrls: z.array(z.string().url()).default([]),
  ingredientNames: z.array(z.string().min(1).max(80)).default([]),
});

export const orderSchema = z.object({
  customer: z.object({
    name: z.string().min(2).max(120),
    email: z.string().email(),
    phone: z.string().min(7).max(30),
  }),
  orderType: z.enum(["DELIVERY", "PICKUP"]),
  address: z
    .object({
      line1: z.string().min(4).max(160),
      line2: z.string().max(120).optional().or(z.literal("")),
      city: z.string().min(2).max(80),
      state: z.string().min(2).max(40),
      postalCode: z.string().min(4).max(20),
      deliveryNotes: z.string().max(240).optional().or(z.literal("")),
    })
    .optional(),
  notes: z.string().max(300).optional().or(z.literal("")),
  paymentMethod: z.enum(["DEMO_CARD", "CASH"]),
  items: z
    .array(
      z.object({
        menuItemId: z.string().min(1),
        quantity: z.coerce.number().int().min(1).max(20),
        specialInstructions: z.string().max(200).optional().or(z.literal("")),
      }),
    )
    .min(1),
});

export const orderStatusSchema = z.object({
  status: z.enum([
    "PENDING",
    "CONFIRMED",
    "PREPARING",
    "READY",
    "OUT_FOR_DELIVERY",
    "COMPLETED",
    "CANCELLED",
  ]),
  note: z.string().max(240).optional().or(z.literal("")),
});

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
