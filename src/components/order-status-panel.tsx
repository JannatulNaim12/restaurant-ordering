import { CheckCircle2, ClipboardList, MapPin } from "lucide-react";
import { Order, OrderStatus } from "@/lib/client-types";
import { formatCurrency } from "@/lib/money";
import { StatusBadge, statusLabel } from "./status-badge";

const statusFlow: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "READY",
  "OUT_FOR_DELIVERY",
  "COMPLETED",
];

export function OrderStatusPanel({ order }: { order: Order }) {
  const activeIndex = statusFlow.indexOf(order.status);

  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-[#157f62]">
              {order.orderNumber}
            </p>
            <h1 className="mt-2 text-3xl font-bold text-stone-950">
              {order.customerName}
            </h1>
            <p className="mt-2 text-sm text-stone-600">
              {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
          <StatusBadge status={order.status} />
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {statusFlow.map((status, index) => {
            const complete =
              order.status === "CANCELLED" ? false : index <= activeIndex;
            return (
              <div
                key={status}
                className={`flex items-center gap-3 rounded-lg border p-3 ${
                  complete
                    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                    : "border-stone-200 bg-stone-50 text-stone-500"
                }`}
              >
                <CheckCircle2 size={18} aria-hidden="true" />
                <span className="text-sm font-semibold">
                  {statusLabel(status)}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center gap-2">
            <ClipboardList size={18} className="text-[#157f62]" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-stone-950">Items</h2>
          </div>
          <div className="divide-y divide-stone-200">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between gap-4 py-3">
                <div>
                  <p className="font-semibold text-stone-950">
                    {item.quantity} x {item.itemName}
                  </p>
                  {item.specialInstructions && (
                    <p className="mt-1 text-sm text-stone-600">
                      {item.specialInstructions}
                    </p>
                  )}
                </div>
                <p className="font-semibold text-stone-950">
                  {formatCurrency(item.lineTotal)}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-stone-950">Total</h2>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-stone-600">Subtotal</span>
                <span className="font-semibold">{formatCurrency(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-600">Tax</span>
                <span className="font-semibold">{formatCurrency(order.tax)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-600">Delivery</span>
                <span className="font-semibold">
                  {formatCurrency(order.deliveryFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-stone-200 pt-4 text-base">
                <span className="font-semibold text-stone-950">Total</span>
                <span className="font-bold text-stone-950">
                  {formatCurrency(order.total)}
                </span>
              </div>
            </div>
          </div>

          {order.address && (
            <div className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
              <div className="mb-3 flex items-center gap-2">
                <MapPin size={18} className="text-[#157f62]" aria-hidden="true" />
                <h2 className="text-lg font-semibold text-stone-950">Delivery</h2>
              </div>
              <p className="text-sm leading-6 text-stone-600">
                {order.address.line1}
                {order.address.line2 ? `, ${order.address.line2}` : ""}
                <br />
                {order.address.city}, {order.address.state}{" "}
                {order.address.postalCode}
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
