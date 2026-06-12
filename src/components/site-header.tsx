"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ClipboardList, LayoutDashboard, LogOut, ShoppingBag, User } from "lucide-react";
import { useEffect, useState } from "react";
import { SessionUser } from "@/lib/client-types";
import { useCart } from "./cart-provider";

const links = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Menu" },
  { href: "/track", label: "Track" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { count } = useCart();
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((response) => response.json())
      .then((data: { user: SessionUser | null }) => setUser(data.user))
      .catch(() => setUser(null));
  }, [pathname]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-black/10 bg-white/92 backdrop-blur">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 font-semibold text-stone-950">
          <span className="grid size-9 place-items-center rounded-lg bg-[#b5411e] text-white">
            <ShoppingBag size={18} aria-hidden="true" />
          </span>
          <span className="hidden text-lg sm:inline">Fire Table Kitchen</span>
          <span className="text-lg sm:hidden">FTK</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-md px-3 py-2 text-sm font-medium ${
                pathname === link.href
                  ? "bg-stone-950 text-white"
                  : "text-stone-700 hover:bg-stone-100"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {user?.role === "ADMIN" && (
            <Link
              href="/admin"
              className="grid size-10 place-items-center rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-100"
              title="Admin dashboard"
            >
              <LayoutDashboard size={18} aria-hidden="true" />
              <span className="sr-only">Admin dashboard</span>
            </Link>
          )}
          <Link
            href="/cart"
            className="relative grid size-10 place-items-center rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-100"
            title="Cart"
          >
            <ShoppingBag size={18} aria-hidden="true" />
            <span className="sr-only">Cart</span>
            {count > 0 && (
              <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-[#157f62] px-1 text-xs font-bold text-white">
                {count}
              </span>
            )}
          </Link>
          {user ? (
            <button
              type="button"
              onClick={logout}
              className="grid size-10 place-items-center rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-100"
              title="Log out"
            >
              <LogOut size={18} aria-hidden="true" />
              <span className="sr-only">Log out</span>
            </button>
          ) : (
            <Link
              href="/account/login"
              className="grid size-10 place-items-center rounded-lg border border-stone-200 text-stone-700 hover:bg-stone-100"
              title="Account"
            >
              <User size={18} aria-hidden="true" />
              <span className="sr-only">Account</span>
            </Link>
          )}
        </div>
      </div>
      <nav className="flex border-t border-black/5 px-2 py-2 md:hidden">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`flex flex-1 items-center justify-center gap-2 rounded-md px-2 py-2 text-sm font-medium ${
              pathname === link.href
                ? "bg-stone-950 text-white"
                : "text-stone-700 hover:bg-stone-100"
            }`}
          >
            {link.href === "/track" && <ClipboardList size={16} aria-hidden="true" />}
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
