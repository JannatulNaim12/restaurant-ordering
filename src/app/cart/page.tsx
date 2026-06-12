"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "@/components/cart-provider";
import { formatCurrency } from "@/lib/money";

export default function CartPage() {
  const {
    items,
    subtotal,
    updateQuantity,
    updateInstructions,
    removeItem,
    clearCart,
  } = useCart();

  return (
    <main className="mx-auto grid w-full max-w-7xl flex-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_360px] lg:px-8">
      <section>
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-[#157f62]">
              Cart
            </p>
            <h1 className="mt-2 text-4xl font-bold text-stone-950">
              Your order
            </h1>
          </div>
          {items.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-stone-300 bg-white px-3 text-sm font-semibold text-stone-700 hover:bg-stone-100"
            >
              <Trash2 size={16} aria-hidden="true" />
              Clear
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="rounded-lg border border-dashed border-stone-300 bg-white p-10 text-center">
            <ShoppingBag className="mx-auto text-stone-400" size={38} aria-hidden="true" />
            <h2 className="mt-4 text-xl font-semibold text-stone-950">
              Your cart is empty
            </h2>
            <Link
              href="/menu"
              className="mt-5 inline-flex h-11 items-center rounded-lg bg-stone-950 px-5 font-semibold text-white hover:bg-[#b5411e]"
            >
              Browse menu
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item) => (
              <article
                key={item.menuItemId}
                className="grid gap-4 rounded-lg border border-stone-200 bg-white p-4 shadow-sm sm:grid-cols-[120px_1fr]"
              >
                <div className="relative aspect-square overflow-hidden rounded-lg bg-stone-100">
                  {item.imageUrl && (
                    <Image
                      src={item.imageUrl}
                      alt={item.name}
                      fill
                      sizes="120px"
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <h2 className="font-semibold text-stone-950">
                          {item.name}
                        </h2>
                        <p className="mt-1 text-sm text-stone-600">
                          {formatCurrency(item.price)} each
                        </p>
                      </div>
                      <p className="font-semibold text-stone-950">
                        {formatCurrency(item.price * item.quantity)}
                      </p>
                    </div>
                    <label className="mt-4 block">
                      <span className="text-sm font-medium text-stone-700">
                        Item notes
                      </span>
                      <input
                        value={item.specialInstructions ?? ""}
                        onChange={(event) =>
                          updateInstructions(item.menuItemId, event.target.value)
                        }
                        className="mt-2 h-10 w-full rounded-lg border border-stone-300 px-3 text-sm"
                        placeholder="No onions"
                      />
                    </label>
                  </div>

                  <div className="flex items-center gap-2 sm:flex-col sm:items-end">
                    <div className="flex h-10 items-center rounded-lg border border-stone-300">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.menuItemId, item.quantity - 1)
                        }
                        className="grid size-10 place-items-center text-stone-600 hover:bg-stone-100"
                        title="Decrease quantity"
                      >
                        <Minus size={15} aria-hidden="true" />
                      </button>
                      <span className="w-9 text-center text-sm font-semibold">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.menuItemId, item.quantity + 1)
                        }
                        className="grid size-10 place-items-center text-stone-600 hover:bg-stone-100"
                        title="Increase quantity"
                      >
                        <Plus size={15} aria-hidden="true" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.menuItemId)}
                      className="grid size-10 place-items-center rounded-lg border border-stone-300 text-stone-600 hover:bg-red-50 hover:text-red-700"
                      title="Remove item"
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <aside className="self-start rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-stone-950">Summary</h2>
        <div className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-stone-600">Subtotal</span>
            <span className="font-semibold text-stone-950">
              {formatCurrency(subtotal)}
            </span>
          </div>
          <div className="flex justify-between text-stone-600">
            <span>Tax and delivery</span>
            <span>Calculated at checkout</span>
          </div>
        </div>
        <Link
          href={items.length > 0 ? "/checkout" : "/menu"}
          className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-lg bg-[#b5411e] px-5 font-semibold text-white hover:bg-[#943515]"
        >
          {items.length > 0 ? "Checkout" : "Browse menu"}
        </Link>
      </aside>
    </main>
  );
}
