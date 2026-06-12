"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { CartItem, MenuItem } from "@/lib/client-types";

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotal: number;
  addItem: (item: MenuItem, quantity?: number, specialInstructions?: string) => void;
  updateQuantity: (menuItemId: string, quantity: number) => void;
  updateInstructions: (menuItemId: string, specialInstructions: string) => void;
  removeItem: (menuItemId: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const storageKey = "restaurant-cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      const stored = window.localStorage.getItem(storageKey);
      if (stored) {
        setItems(JSON.parse(stored) as CartItem[]);
      }
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded) {
      window.localStorage.setItem(storageKey, JSON.stringify(items));
    }
  }, [items, loaded]);

  const value = useMemo<CartContextValue>(() => {
    const addItem = (
      item: MenuItem,
      quantity = 1,
      specialInstructions = "",
    ) => {
      setItems((current) => {
        const existing = current.find((cartItem) => cartItem.menuItemId === item.id);
        if (existing) {
          return current.map((cartItem) =>
            cartItem.menuItemId === item.id
              ? {
                  ...cartItem,
                  quantity: cartItem.quantity + quantity,
                  specialInstructions:
                    specialInstructions || cartItem.specialInstructions,
                }
              : cartItem,
          );
        }

        return [
          ...current,
          {
            menuItemId: item.id,
            name: item.name,
            price: item.price,
            imageUrl: item.images[0]?.imageUrl ?? "",
            quantity,
            specialInstructions,
          },
        ];
      });
    };

    return {
      items,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      subtotal: items.reduce((sum, item) => sum + item.quantity * item.price, 0),
      addItem,
      updateQuantity: (menuItemId, quantity) => {
        setItems((current) =>
          current
            .map((item) =>
              item.menuItemId === menuItemId
                ? { ...item, quantity: Math.max(0, quantity) }
                : item,
            )
            .filter((item) => item.quantity > 0),
        );
      },
      updateInstructions: (menuItemId, specialInstructions) => {
        setItems((current) =>
          current.map((item) =>
            item.menuItemId === menuItemId
              ? { ...item, specialInstructions }
              : item,
          ),
        );
      },
      removeItem: (menuItemId) => {
        setItems((current) =>
          current.filter((item) => item.menuItemId !== menuItemId),
        );
      },
      clearCart: () => setItems([]),
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider.");
  }

  return context;
}
