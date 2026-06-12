export type SessionUser = {
  id: string;
  email: string;
  role: "CUSTOMER" | "ADMIN";
  name: string | null;
};

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
  _count?: { menuItems: number };
};

export type MenuItem = {
  id: string;
  categoryId: string;
  category: Category;
  name: string;
  slug: string;
  description: string;
  price: number;
  calories: number | null;
  prepMinutes: number;
  isFeatured: boolean;
  isAvailable: boolean;
  images: Array<{
    id: string;
    imageUrl: string;
    altText: string | null;
    sortOrder: number;
  }>;
  ingredients: Array<{
    id: string;
    name: string;
    allergen: boolean;
    quantityNote: string | null;
  }>;
};

export type CartItem = {
  menuItemId: string;
  name: string;
  price: number;
  imageUrl: string;
  quantity: number;
  specialInstructions?: string;
};

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PREPARING"
  | "READY"
  | "OUT_FOR_DELIVERY"
  | "COMPLETED"
  | "CANCELLED";

export type Order = {
  id: string;
  orderNumber: string;
  orderType: "DELIVERY" | "PICKUP";
  status: OrderStatus;
  subtotal: number;
  tax: number;
  deliveryFee: number;
  total: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  notes: string | null;
  address: {
    line1: string;
    line2: string | null;
    city: string;
    state: string;
    postalCode: string;
    deliveryNotes: string | null;
  } | null;
  items: Array<{
    id: string;
    menuItemId: string | null;
    itemName: string;
    unitPrice: number;
    quantity: number;
    specialInstructions: string | null;
    lineTotal: number;
  }>;
  payment: {
    method: "DEMO_CARD" | "CASH";
    status: "PENDING" | "PAID" | "FAILED" | "REFUNDED";
    amount: number;
  } | null;
  statusHistory: Array<{
    id: string;
    status: OrderStatus;
    note: string | null;
    createdAt: string;
  }>;
  createdAt: string;
};

export type RestaurantSettings = {
  restaurantName: string;
  addressLine: string;
  phone: string;
  email: string;
  heroImageUrl: string | null;
  taxRate: number;
  deliveryFee: number;
  minimumOrder: number;
  isOrderingEnabled: boolean;
  openingHoursJson: Record<string, string> | null;
};
