"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Clock, Minus, Plus, ShoppingBag, Utensils } from "lucide-react";
import { useEffect, useState } from "react";
import { MenuItem } from "@/lib/client-types";
import { formatCurrency } from "@/lib/money";
import { useCart } from "./cart-provider";

export function ItemDetailClient({ id }: { id: string }) {
  const { addItem } = useCart();
  const [item, setItem] = useState<MenuItem | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/menu-items/${id}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Menu item not found.");
        }
        return response.json();
      })
      .then((data: { item: MenuItem }) => setItem(data.item))
      .catch((fetchError: Error) => setError(fetchError.message));
  }, [id]);

  if (error) {
    return (
      <main className="mx-auto max-w-4xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-800">
          {error}
        </div>
      </main>
    );
  }

  if (!item) {
    return (
      <main className="mx-auto max-w-6xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-[520px] animate-pulse rounded-lg bg-white" />
      </main>
    );
  }

  const image = item.images[0]?.imageUrl;

  return (
    <main className="mx-auto grid w-full max-w-6xl flex-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_420px] lg:px-8">
      <section>
        <Link
          href="/menu"
          className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-stone-600 hover:text-[#b5411e]"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          Menu
        </Link>
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-stone-100">
          {image ? (
            <Image
              src={image}
              alt={item.images[0]?.altText ?? item.name}
              fill
              priority
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="object-cover"
            />
          ) : (
            <div className="grid h-full place-items-center text-stone-400">
              <Utensils size={42} aria-hidden="true" />
            </div>
          )}
        </div>
      </section>

      <aside className="self-start rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wide text-[#157f62]">
          {item.category.name}
        </p>
        <h1 className="mt-2 text-3xl font-bold text-stone-950">{item.name}</h1>
        <p className="mt-3 text-2xl font-semibold text-[#b5411e]">
          {formatCurrency(item.price)}
        </p>
        <p className="mt-4 leading-7 text-stone-600">{item.description}</p>

        <div className="mt-5 flex flex-wrap gap-2 text-sm text-stone-600">
          <span className="inline-flex items-center gap-2 rounded-md bg-stone-100 px-3 py-2">
            <Clock size={16} aria-hidden="true" />
            {item.prepMinutes} min
          </span>
          {item.calories && (
            <span className="rounded-md bg-stone-100 px-3 py-2">
              {item.calories} cal
            </span>
          )}
        </div>

        {item.ingredients.length > 0 && (
          <div className="mt-6">
            <h2 className="font-semibold text-stone-950">Ingredients</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {item.ingredients.map((ingredient) => (
                <span
                  key={ingredient.id}
                  className="rounded-md border border-stone-200 px-3 py-1 text-sm text-stone-600"
                >
                  {ingredient.name}
                </span>
              ))}
            </div>
          </div>
        )}

        <label className="mt-6 block">
          <span className="text-sm font-semibold text-stone-800">
            Special instructions
          </span>
          <textarea
            value={specialInstructions}
            onChange={(event) => setSpecialInstructions(event.target.value)}
            rows={3}
            className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
            placeholder="Sauce on the side"
          />
        </label>

        <div className="mt-6 flex items-center justify-between gap-4">
          <div className="flex h-11 items-center rounded-lg border border-stone-300 bg-white">
            <button
              type="button"
              onClick={() => setQuantity((current) => Math.max(1, current - 1))}
              className="grid size-11 place-items-center text-stone-600 hover:bg-stone-100"
              title="Decrease quantity"
            >
              <Minus size={16} aria-hidden="true" />
            </button>
            <span className="w-10 text-center font-semibold">{quantity}</span>
            <button
              type="button"
              onClick={() => setQuantity((current) => current + 1)}
              className="grid size-11 place-items-center text-stone-600 hover:bg-stone-100"
              title="Increase quantity"
            >
              <Plus size={16} aria-hidden="true" />
            </button>
          </div>
          <button
            type="button"
            disabled={!item.isAvailable}
            onClick={() => {
              addItem(item, quantity, specialInstructions);
              setMessage("Added to cart.");
            }}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-stone-950 px-4 font-semibold text-white hover:bg-[#b5411e] disabled:cursor-not-allowed disabled:bg-stone-300"
          >
            <ShoppingBag size={17} aria-hidden="true" />
            {item.isAvailable ? "Add to cart" : "Sold out"}
          </button>
        </div>

        {message && (
          <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">
            {message}
          </p>
        )}
      </aside>
    </main>
  );
}
