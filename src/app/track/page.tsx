"use client";

import { FormEvent, useState } from "react";
import { Search } from "lucide-react";
import { Order } from "@/lib/client-types";
import { OrderStatusPanel } from "@/components/order-status-panel";

export default function TrackPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function lookup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setOrder(null);

    const response = await fetch(`/api/orders/${orderNumber.trim()}`);
    const data = (await response.json()) as { order?: Order; error?: string };
    setLoading(false);

    if (!response.ok || !data.order) {
      setError(data.error ?? "Order could not be found.");
      return;
    }

    setOrder(data.order);
  }

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-[#157f62]">
          Tracking
        </p>
        <h1 className="mt-2 text-4xl font-bold text-stone-950">
          Order status
        </h1>
      </div>

      <form
        onSubmit={lookup}
        className="mb-8 flex max-w-2xl flex-col gap-3 rounded-lg border border-stone-200 bg-white p-4 shadow-sm sm:flex-row"
      >
        <label className="relative flex-1">
          <span className="sr-only">Order number</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
            size={18}
            aria-hidden="true"
          />
          <input
            required
            value={orderNumber}
            onChange={(event) => setOrderNumber(event.target.value)}
            placeholder="FTK-1001"
            className="h-12 w-full rounded-lg border border-stone-300 pl-10 pr-3"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="h-12 rounded-lg bg-stone-950 px-5 font-semibold text-white hover:bg-[#b5411e] disabled:bg-stone-300"
        >
          {loading ? "Looking..." : "Track"}
        </button>
      </form>

      {error && (
        <div className="max-w-2xl rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {order && <OrderStatusPanel order={order} />}
    </main>
  );
}
