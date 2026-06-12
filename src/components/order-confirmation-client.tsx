"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Order } from "@/lib/client-types";
import { OrderStatusPanel } from "./order-status-panel";

export function OrderConfirmationClient({ orderNumber }: { orderNumber: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/orders/${orderNumber}`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Order could not be found.");
        }
        return response.json();
      })
      .then((data: { order: Order }) => setOrder(data.order))
      .catch((fetchError: Error) => setError(fetchError.message));
  }, [orderNumber]);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-800">
          {error}
        </div>
      ) : order ? (
        <>
          <div className="mb-6">
            <p className="text-sm font-semibold uppercase tracking-wide text-[#157f62]">
              Confirmation
            </p>
            <h1 className="mt-2 text-4xl font-bold text-stone-950">
              Order received
            </h1>
          </div>
          <OrderStatusPanel order={order} />
        </>
      ) : (
        <div className="h-[520px] animate-pulse rounded-lg bg-white" />
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/menu"
          className="inline-flex h-11 items-center rounded-lg bg-stone-950 px-5 font-semibold text-white hover:bg-[#b5411e]"
        >
          Order again
        </Link>
        <Link
          href="/track"
          className="inline-flex h-11 items-center rounded-lg border border-stone-300 bg-white px-5 font-semibold text-stone-700 hover:bg-stone-100"
        >
          Track another order
        </Link>
      </div>
    </main>
  );
}
