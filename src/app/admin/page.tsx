"use client";

import Link from "next/link";
import { ArrowRight, DollarSign, ListChecks, PackageCheck, Utensils } from "lucide-react";
import { useEffect, useState } from "react";
import { AdminGate } from "@/components/admin-gate";
import { StatusBadge } from "@/components/status-badge";
import { Order } from "@/lib/client-types";
import { formatCurrency } from "@/lib/money";

type Summary = {
  orderCount: number;
  revenue: number;
  todayOrderCount: number;
  todayRevenue: number;
  pendingOrders: number;
  menuItemCount: number;
  recentOrders: Order[];
};

const metricIcons = [DollarSign, ListChecks, PackageCheck, Utensils];

export default function AdminDashboardPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/summary")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Dashboard could not be loaded.");
        }
        return response.json();
      })
      .then((data: { summary: Summary }) => setSummary(data.summary))
      .catch((fetchError: Error) => setError(fetchError.message));
  }, []);

  const metrics = summary
    ? [
        { label: "Revenue", value: formatCurrency(summary.revenue) },
        { label: "Orders", value: summary.orderCount },
        { label: "Open orders", value: summary.pendingOrders },
        { label: "Menu items", value: summary.menuItemCount },
      ]
    : [];

  return (
    <AdminGate>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-[#157f62]">
              Dashboard
            </p>
            <h1 className="mt-2 text-4xl font-bold text-stone-950">
              Restaurant overview
            </h1>
          </div>
          <Link
            href="/admin/orders"
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-stone-950 px-4 font-semibold text-white hover:bg-[#b5411e]"
          >
            Orders
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        )}

        {summary ? (
          <>
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {metrics.map((metric, index) => {
                const Icon = metricIcons[index];
                return (
                  <div
                    key={metric.label}
                    className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-medium text-stone-600">
                        {metric.label}
                      </p>
                      <span className="grid size-9 place-items-center rounded-lg bg-[#157f62]/10 text-[#157f62]">
                        <Icon size={18} aria-hidden="true" />
                      </span>
                    </div>
                    <p className="mt-4 text-3xl font-bold text-stone-950">
                      {metric.value}
                    </p>
                  </div>
                );
              })}
            </section>

            <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-stone-950">
                    Recent orders
                  </h2>
                  <p className="mt-1 text-sm text-stone-600">
                    Today: {summary.todayOrderCount} orders,{" "}
                    {formatCurrency(summary.todayRevenue)}
                  </p>
                </div>
                <Link
                  href="/admin/orders"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#b5411e] hover:text-stone-950"
                >
                  View all
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>

              <div className="divide-y divide-stone-200">
                {summary.recentOrders.length > 0 ? (
                  summary.recentOrders.map((order) => (
                    <div
                      key={order.id}
                      className="flex flex-wrap items-center justify-between gap-4 py-4"
                    >
                      <div>
                        <p className="font-semibold text-stone-950">
                          {order.orderNumber}
                        </p>
                        <p className="mt-1 text-sm text-stone-600">
                          {order.customerName} - {formatCurrency(order.total)}
                        </p>
                      </div>
                      <StatusBadge status={order.status} />
                    </div>
                  ))
                ) : (
                  <div className="py-10 text-center text-stone-600">
                    No orders yet.
                  </div>
                )}
              </div>
            </section>
          </>
        ) : (
          <div className="h-80 animate-pulse rounded-lg bg-white" />
        )}
      </div>
    </AdminGate>
  );
}
