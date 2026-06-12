"use client";

import { useRouter } from "next/navigation";
import { CreditCard, Loader2, MapPin, ShoppingBag } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { useCart } from "@/components/cart-provider";
import { Order, RestaurantSettings } from "@/lib/client-types";
import { formatCurrency } from "@/lib/money";

type CheckoutForm = {
  name: string;
  email: string;
  phone: string;
  orderType: "DELIVERY" | "PICKUP";
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  deliveryNotes: string;
  notes: string;
  paymentMethod: "DEMO_CARD" | "CASH";
};

const initialForm: CheckoutForm = {
  name: "",
  email: "",
  phone: "",
  orderType: "DELIVERY",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postalCode: "",
  deliveryNotes: "",
  notes: "",
  paymentMethod: "DEMO_CARD",
};

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clearCart } = useCart();
  const [settings, setSettings] = useState<RestaurantSettings | null>(null);
  const [form, setForm] = useState<CheckoutForm>(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/settings")
      .then((response) => response.json())
      .then((data: { settings: RestaurantSettings | null }) =>
        setSettings(data.settings),
      )
      .catch(() => setSettings(null));
  }, []);

  const deliveryFee =
    form.orderType === "DELIVERY" ? settings?.deliveryFee ?? 0 : 0;
  const tax = subtotal * (settings?.taxRate ?? 0.0825);
  const estimatedTotal = subtotal + tax + deliveryFee;

  function updateField<K extends keyof CheckoutForm>(
    key: K,
    value: CheckoutForm[K],
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submitOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (items.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    setSubmitting(true);
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customer: {
          name: form.name,
          email: form.email,
          phone: form.phone,
        },
        orderType: form.orderType,
        address:
          form.orderType === "DELIVERY"
            ? {
                line1: form.line1,
                line2: form.line2,
                city: form.city,
                state: form.state,
                postalCode: form.postalCode,
                deliveryNotes: form.deliveryNotes,
              }
            : undefined,
        notes: form.notes,
        paymentMethod: form.paymentMethod,
        items: items.map((item) => ({
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          specialInstructions: item.specialInstructions ?? "",
        })),
      }),
    });
    const data = (await response.json()) as { order?: Order; error?: string };
    setSubmitting(false);

    if (!response.ok || !data.order) {
      setError(data.error ?? "Order could not be placed.");
      return;
    }

    clearCart();
    router.push(`/order-confirmation/${data.order.orderNumber}`);
  }

  return (
    <main className="mx-auto grid w-full max-w-7xl flex-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_380px] lg:px-8">
      <form onSubmit={submitOrder} className="space-y-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-[#157f62]">
            Checkout
          </p>
          <h1 className="mt-2 text-4xl font-bold text-stone-950">
            Finish order
          </h1>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-stone-950">Contact</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block sm:col-span-2">
              <span className="text-sm font-medium text-stone-700">Name</span>
              <input
                required
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                className="mt-2 h-11 w-full rounded-lg border border-stone-300 px-3"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-stone-700">Email</span>
              <input
                required
                type="email"
                value={form.email}
                onChange={(event) => updateField("email", event.target.value)}
                className="mt-2 h-11 w-full rounded-lg border border-stone-300 px-3"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-stone-700">Phone</span>
              <input
                required
                value={form.phone}
                onChange={(event) => updateField("phone", event.target.value)}
                className="mt-2 h-11 w-full rounded-lg border border-stone-300 px-3"
              />
            </label>
          </div>
        </section>

        <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-stone-950">Fulfillment</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {(["DELIVERY", "PICKUP"] as const).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => updateField("orderType", type)}
                className={`flex h-12 items-center justify-center gap-2 rounded-lg border font-semibold ${
                  form.orderType === type
                    ? "border-stone-950 bg-stone-950 text-white"
                    : "border-stone-300 bg-white text-stone-700 hover:bg-stone-100"
                }`}
              >
                {type === "DELIVERY" ? (
                  <MapPin size={18} aria-hidden="true" />
                ) : (
                  <ShoppingBag size={18} aria-hidden="true" />
                )}
                {type === "DELIVERY" ? "Delivery" : "Pickup"}
              </button>
            ))}
          </div>

          {form.orderType === "DELIVERY" && (
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="text-sm font-medium text-stone-700">
                  Address line 1
                </span>
                <input
                  required
                  value={form.line1}
                  onChange={(event) => updateField("line1", event.target.value)}
                  className="mt-2 h-11 w-full rounded-lg border border-stone-300 px-3"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="text-sm font-medium text-stone-700">
                  Address line 2
                </span>
                <input
                  value={form.line2}
                  onChange={(event) => updateField("line2", event.target.value)}
                  className="mt-2 h-11 w-full rounded-lg border border-stone-300 px-3"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-stone-700">City</span>
                <input
                  required
                  value={form.city}
                  onChange={(event) => updateField("city", event.target.value)}
                  className="mt-2 h-11 w-full rounded-lg border border-stone-300 px-3"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-stone-700">State</span>
                <input
                  required
                  value={form.state}
                  onChange={(event) => updateField("state", event.target.value)}
                  className="mt-2 h-11 w-full rounded-lg border border-stone-300 px-3"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-stone-700">
                  Postal code
                </span>
                <input
                  required
                  value={form.postalCode}
                  onChange={(event) =>
                    updateField("postalCode", event.target.value)
                  }
                  className="mt-2 h-11 w-full rounded-lg border border-stone-300 px-3"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-stone-700">
                  Delivery notes
                </span>
                <input
                  value={form.deliveryNotes}
                  onChange={(event) =>
                    updateField("deliveryNotes", event.target.value)
                  }
                  className="mt-2 h-11 w-full rounded-lg border border-stone-300 px-3"
                />
              </label>
            </div>
          )}
        </section>

        <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-stone-950">Payment</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {(["DEMO_CARD", "CASH"] as const).map((method) => (
              <button
                key={method}
                type="button"
                onClick={() => updateField("paymentMethod", method)}
                className={`flex h-12 items-center justify-center gap-2 rounded-lg border font-semibold ${
                  form.paymentMethod === method
                    ? "border-stone-950 bg-stone-950 text-white"
                    : "border-stone-300 bg-white text-stone-700 hover:bg-stone-100"
                }`}
              >
                <CreditCard size={18} aria-hidden="true" />
                {method === "DEMO_CARD" ? "Demo card" : "Cash"}
              </button>
            ))}
          </div>
          <label className="mt-5 block">
            <span className="text-sm font-medium text-stone-700">
              Order notes
            </span>
            <textarea
              value={form.notes}
              onChange={(event) => updateField("notes", event.target.value)}
              rows={3}
              className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-2"
            />
          </label>
        </section>

        <button
          type="submit"
          disabled={submitting || items.length === 0}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#b5411e] px-5 font-semibold text-white hover:bg-[#943515] disabled:cursor-not-allowed disabled:bg-stone-300"
        >
          {submitting && <Loader2 className="animate-spin" size={18} aria-hidden="true" />}
          Place order
        </button>
      </form>

      <aside className="self-start rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-stone-950">Order summary</h2>
        <div className="mt-4 space-y-3">
          {items.map((item) => (
            <div key={item.menuItemId} className="flex justify-between gap-4 text-sm">
              <span className="text-stone-600">
                {item.quantity} x {item.name}
              </span>
              <span className="font-semibold text-stone-950">
                {formatCurrency(item.quantity * item.price)}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-5 space-y-3 border-t border-stone-200 pt-4 text-sm">
          <div className="flex justify-between">
            <span className="text-stone-600">Subtotal</span>
            <span className="font-semibold">{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-600">Tax</span>
            <span className="font-semibold">{formatCurrency(tax)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-stone-600">Delivery</span>
            <span className="font-semibold">{formatCurrency(deliveryFee)}</span>
          </div>
          <div className="flex justify-between border-t border-stone-200 pt-4 text-base">
            <span className="font-semibold text-stone-950">Total</span>
            <span className="font-bold text-stone-950">
              {formatCurrency(estimatedTotal)}
            </span>
          </div>
        </div>
      </aside>
    </main>
  );
}
