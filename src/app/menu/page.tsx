"use client";

import { Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { MenuCard } from "@/components/menu-card";
import { Category, MenuItem } from "@/lib/client-types";

export default function MenuPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/categories")
      .then((response) => response.json())
      .then((data: { categories: Category[] }) =>
        setCategories(data.categories.filter((category) => category.isActive)),
      )
      .catch(() => setError("Categories could not be loaded."));
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ available: "true" });
    if (activeCategory !== "all") {
      params.set("category", activeCategory);
    }
    if (search.trim()) {
      params.set("search", search.trim());
    }

    queueMicrotask(() => {
      setLoading(true);
      fetch(`/api/menu-items?${params.toString()}`, {
        signal: controller.signal,
      })
        .then((response) => response.json())
        .then((data: { items: MenuItem[] }) => {
          setItems(data.items ?? []);
          setError("");
        })
        .catch((fetchError: Error) => {
          if (fetchError.name !== "AbortError") {
            setError("Menu items could not be loaded.");
          }
        })
        .finally(() => setLoading(false));
    });

    return () => controller.abort();
  }, [activeCategory, search]);

  const categoryButtons = useMemo(
    () => [{ id: "all", slug: "all", name: "All" }, ...categories],
    [categories],
  );

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-[#157f62]">
            Menu
          </p>
          <h1 className="mt-2 text-4xl font-bold text-stone-950">
            Order online
          </h1>
        </div>

        <label className="relative block w-full max-w-md">
          <span className="sr-only">Search menu</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-400"
            size={18}
            aria-hidden="true"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search dishes"
            className="h-12 w-full rounded-lg border border-stone-300 bg-white pl-10 pr-3 text-sm text-stone-950 shadow-sm"
          />
        </label>
      </div>

      <div className="mb-7 flex gap-2 overflow-x-auto pb-2">
        {categoryButtons.map((category) => (
          <button
            key={category.slug}
            type="button"
            onClick={() => setActiveCategory(category.slug)}
            className={`h-10 shrink-0 rounded-lg px-4 text-sm font-semibold ${
              activeCategory === category.slug
                ? "bg-stone-950 text-white"
                : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-100"
            }`}
          >
            {category.name}
          </button>
        ))}
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <div
              key={index}
              className="h-80 animate-pulse rounded-lg border border-stone-200 bg-white"
            />
          ))}
        </div>
      ) : items.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <MenuCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-dashed border-stone-300 bg-white p-10 text-center text-stone-600">
          No menu items match that search.
        </div>
      )}
    </main>
  );
}
