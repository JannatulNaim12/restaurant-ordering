"use client";

import { useEffect, useMemo, useState } from "react";
import { RefreshCw, Save } from "lucide-react";
import { AdminGate } from "@/components/admin-gate";
import { OrderStatusPanel } from "@/components/order-status-panel";
import { StatusBadge, statusLabel } from "@/components/status-badge";
import { Order, OrderStatus } from "@/lib/client-types";
import { formatCurrency } from "@/lib/money";

const statuses: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "READY",
  "OUT_FOR_DELIVERY",
  "COMPLETED",
  "CANCELLED",
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draftStatus, setDraftStatus] = useState<OrderStatus>("PENDING");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const selectedOrder = useMemo(
    () => orders.find((order) => order.id === selectedId) ?? orders[0],
    [orders, selectedId],
  );

  function loadOrders() {
    setLoading(true);
    fetch("/api/admin/orders")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Orders could not be loaded.");
        }
        return response.json();
      })
      .then((data: { orders: Order[] }) => {
        setOrders(data.orders);
        if (!selectedId && data.orders[0]) {
          setSelectedId(data.orders[0].id);
          setDraftStatus(data.orders[0].status);
        }
        setError("");
      })
      .catch((fetchError: Error) => setError(fetchError.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    let ignore = false;
    queueMicrotask(() => {
      setLoading(true);
      fetch("/api/admin/orders")
        .then((response) => {
          if (!response.ok) {
            throw new Error("Orders could not be loaded.");
          }
          return response.json();
        })
        .then((data: { orders: Order[] }) => {
          if (ignore) {
            return;
          }
          setOrders(data.orders);
          if (data.orders[0]) {
            setSelectedId(data.orders[0].id);
            setDraftStatus(data.orders[0].status);
          }
          setError("");
        })
        .catch((fetchError: Error) => {
          if (!ignore) {
            setError(fetchError.message);
          }
        })
        .finally(() => {
          if (!ignore) {
            setLoading(false);
          }
        });
    });

    return () => {
      ignore = true;
    };
  }, []);

  async function updateStatus() {
    if (!selectedOrder) {
      return;
    }

    setError("");
    setMessage("");
    const response = await fetch(`/api/orders/${selectedOrder.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: draftStatus, note }),
    });
    const data = (await response.json()) as { order?: Order; error?: string };

    if (!response.ok || !data.order) {
      setError(data.error ?? "Status could not be updated.");
      return;
    }

    setOrders((current) =>
      current.map((order) => (order.id === data.order?.id ? data.order : order)),
    );
    setDraftStatus(data.order.status);
    setNote("");
    setMessage("Order status updated.");
  }

  return (
    <AdminGate>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-[#157f62]">
              Admin
            </p>
            <h1 className="mt-2 text-4xl font-bold text-stone-950">Orders</h1>
          </div>
          <button
            type="button"
            onClick={loadOrders}
            className="inline-flex h-11 items-center gap-2 rounded-lg border border-stone-300 bg-white px-4 font-semibold text-stone-700 hover:bg-stone-100"
          >
            <RefreshCw size={17} aria-hidden="true" />
            Refresh
          </button>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        )}
        {message && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            {message}
          </div>
        )}

        {loading ? (
          <div className="h-96 animate-pulse rounded-lg bg-white" />
        ) : orders.length === 0 ? (
          <div className="rounded-lg border border-dashed border-stone-300 bg-white p-10 text-center text-stone-600">
            No orders yet.
          </div>
        ) : (
          <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
            <section className="space-y-3">
              {orders.map((order) => (
                <button
                  key={order.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(order.id);
                    setDraftStatus(order.status);
                  }}
                  className={`w-full rounded-lg border bg-white p-4 text-left shadow-sm ${
                    selectedOrder?.id === order.id
                      ? "border-stone-950"
                      : "border-stone-200 hover:border-stone-400"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-stone-950">
                        {order.orderNumber}
                      </p>
                      <p className="mt-1 text-sm text-stone-600">
                        {order.customerName}
                      </p>
                    </div>
                    <StatusBadge status={order.status} />
                  </div>
                  <div className="mt-3 flex justify-between text-sm text-stone-600">
                    <span>{order.orderType === "DELIVERY" ? "Delivery" : "Pickup"}</span>
                    <span className="font-semibold text-stone-950">
                      {formatCurrency(order.total)}
                    </span>
                  </div>
                </button>
              ))}
            </section>

            {selectedOrder && (
              <section className="space-y-5">
                <div className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
                  <h2 className="text-xl font-semibold text-stone-950">
                    Update status
                  </h2>
                  <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_1fr_auto]">
                    <label className="block">
                      <span className="text-sm font-medium text-stone-700">
                        Status
                      </span>
                      <select
                        value={draftStatus}
                        onChange={(event) =>
                          setDraftStatus(event.target.value as OrderStatus)
                        }
                        className="mt-2 h-11 w-full rounded-lg border border-stone-300 px-3"
                      >
                        {statuses.map((status) => (
                          <option key={status} value={status}>
                            {statusLabel(status)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="block">
                      <span className="text-sm font-medium text-stone-700">
                        Note
                      </span>
                      <input
                        value={note}
                        onChange={(event) => setNote(event.target.value)}
                        className="mt-2 h-11 w-full rounded-lg border border-stone-300 px-3"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={updateStatus}
                      className="inline-flex h-11 items-center justify-center gap-2 self-end rounded-lg bg-stone-950 px-4 font-semibold text-white hover:bg-[#b5411e]"
                    >
                      <Save size={17} aria-hidden="true" />
                      Save
                    </button>
                  </div>
                </div>
                <OrderStatusPanel order={selectedOrder} />
              </section>
            )}
          </div>
        )}
      </div>
    </AdminGate>
  );
}
