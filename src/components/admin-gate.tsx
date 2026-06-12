"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Boxes, ClipboardList, LayoutDashboard, Utensils } from "lucide-react";
import { ReactNode, useEffect, useState } from "react";
import { SessionUser } from "@/lib/client-types";

const adminLinks = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ClipboardList },
  { href: "/admin/menu-items", label: "Menu", icon: Utensils },
  { href: "/admin/categories", label: "Categories", icon: Boxes },
];

export function AdminGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((response) => response.json())
      .then((data: { user: SessionUser | null }) => {
        if (data.user?.role !== "ADMIN") {
          router.replace("/admin/login");
          return;
        }
        setUser(data.user);
      })
      .catch(() => router.replace("/admin/login"))
      .finally(() => setChecking(false));
  }, [router]);

  if (checking || !user) {
    return (
      <main className="mx-auto grid min-h-[65vh] max-w-7xl place-items-center px-4">
        <div className="rounded-lg border border-stone-200 bg-white px-6 py-5 text-stone-700 shadow-sm">
          Loading admin workspace...
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[220px_1fr] lg:px-8">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="rounded-lg border border-stone-200 bg-white p-2 shadow-sm">
          {adminLinks.map((link) => {
            const Icon = link.icon;
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-semibold ${
                  active
                    ? "bg-stone-950 text-white"
                    : "text-stone-700 hover:bg-stone-100"
                }`}
              >
                <Icon size={17} aria-hidden="true" />
                {link.label}
              </Link>
            );
          })}
        </div>
      </aside>
      <section>{children}</section>
    </main>
  );
}
