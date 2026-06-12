"use client";

import Link from "next/link";
import Image from "next/image";
import { Clock, Plus, Utensils } from "lucide-react";
import { MenuItem } from "@/lib/client-types";
import { formatCurrency } from "@/lib/money";
import { useCart } from "./cart-provider";

export function MenuCard({ item }: { item: MenuItem }) {
  const { addItem } = useCart();
  const image = item.images[0]?.imageUrl;

  return (
    <article className="overflow-hidden rounded-lg border border-stone-200 bg-white shadow-sm">
      <Link href={`/menu/${item.slug}`} className="block">
        <div className="relative aspect-[4/3] bg-stone-100">
          {image ? (
            <Image
              src={image}
              alt={item.images[0]?.altText ?? item.name}
              fill
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="grid h-full place-items-center text-stone-400">
              <Utensils size={34} aria-hidden="true" />
            </div>
          )}
        </div>
      </Link>
      <div className="space-y-4 p-4">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#157f62]">
                {item.category.name}
              </p>
              <Link
                href={`/menu/${item.slug}`}
                className="mt-1 block text-lg font-semibold text-stone-950 hover:text-[#b5411e]"
              >
                {item.name}
              </Link>
            </div>
            <p className="font-semibold text-stone-950">
              {formatCurrency(item.price)}
            </p>
          </div>
          <p className="line-clamp-2 min-h-11 text-sm leading-6 text-stone-600">
            {item.description}
          </p>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-stone-500">
            <Clock size={14} aria-hidden="true" />
            {item.prepMinutes} min
          </span>
          <button
            type="button"
            onClick={() => addItem(item)}
            disabled={!item.isAvailable}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-stone-950 px-3 text-sm font-semibold text-white hover:bg-[#b5411e] disabled:cursor-not-allowed disabled:bg-stone-300"
          >
            <Plus size={16} aria-hidden="true" />
            {item.isAvailable ? "Add" : "Sold out"}
          </button>
        </div>
      </div>
    </article>
  );
}
