"use client";

import Image from "next/image";
import { FormEvent, useCallback, useEffect, useState } from "react";
import { Edit3, Plus, Save, Trash2, Utensils, X } from "lucide-react";
import { AdminGate } from "@/components/admin-gate";
import { Category, MenuItem } from "@/lib/client-types";
import { formatCurrency } from "@/lib/money";

type MenuForm = {
  categoryId: string;
  name: string;
  slug: string;
  description: string;
  price: string;
  calories: string;
  prepMinutes: string;
  isFeatured: boolean;
  isAvailable: boolean;
  imageUrls: string;
  ingredientNames: string;
};

const emptyForm: MenuForm = {
  categoryId: "",
  name: "",
  slug: "",
  description: "",
  price: "",
  calories: "",
  prepMinutes: "15",
  isFeatured: false,
  isAvailable: true,
  imageUrls: "",
  ingredientNames: "",
};

function splitLines(value: string) {
  return value
    .split(/\r?\n|,/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export default function AdminMenuItemsPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<MenuItem[]>([]);
  const [form, setForm] = useState<MenuForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadData = useCallback(() => {
    Promise.all([
      fetch("/api/categories").then((response) => response.json()),
      fetch("/api/menu-items").then((response) => response.json()),
    ])
      .then(([categoryData, itemData]) => {
        const loadedCategories = categoryData.categories as Category[];
        setCategories(loadedCategories);
        setItems(itemData.items ?? []);
        setForm((current) =>
          current.categoryId || !loadedCategories[0]
            ? current
            : { ...current, categoryId: loadedCategories[0].id },
        );
      })
      .catch(() => setError("Menu data could not be loaded."));
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  function editItem(item: MenuItem) {
    setEditingId(item.id);
    setForm({
      categoryId: item.categoryId,
      name: item.name,
      slug: item.slug,
      description: item.description,
      price: String(item.price),
      calories: item.calories ? String(item.calories) : "",
      prepMinutes: String(item.prepMinutes),
      isFeatured: item.isFeatured,
      isAvailable: item.isAvailable,
      imageUrls: item.images.map((image) => image.imageUrl).join("\n"),
      ingredientNames: item.ingredients
        .map((ingredient) => ingredient.name)
        .join("\n"),
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm({
      ...emptyForm,
      categoryId: categories[0]?.id ?? "",
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    const payload = {
      ...form,
      price: Number(form.price),
      calories: form.calories ? Number(form.calories) : null,
      prepMinutes: Number(form.prepMinutes),
      imageUrls: splitLines(form.imageUrls),
      ingredientNames: splitLines(form.ingredientNames),
    };

    const response = await fetch(
      editingId ? `/api/menu-items/${editingId}` : "/api/menu-items",
      {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
    const data = (await response.json()) as { error?: string };

    if (!response.ok) {
      setError(data.error ?? "Menu item could not be saved.");
      return;
    }

    setMessage(editingId ? "Menu item updated." : "Menu item created.");
    resetForm();
    loadData();
  }

  async function deleteItem(id: string) {
    setError("");
    setMessage("");
    const response = await fetch(`/api/menu-items/${id}`, { method: "DELETE" });
    const data = (await response.json()) as { error?: string };

    if (!response.ok) {
      setError(data.error ?? "Menu item could not be deleted.");
      return;
    }

    setMessage("Menu item deleted.");
    loadData();
  }

  return (
    <AdminGate>
      <div className="space-y-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-[#157f62]">
            Admin
          </p>
          <h1 className="mt-2 text-4xl font-bold text-stone-950">
            Menu items
          </h1>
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

        <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex items-center justify-between gap-4">
            <h2 className="text-xl font-semibold text-stone-950">
              {editingId ? "Edit item" : "Add item"}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="grid size-10 place-items-center rounded-lg border border-stone-300 text-stone-600 hover:bg-stone-100"
                title="Cancel edit"
              >
                <X size={17} aria-hidden="true" />
              </button>
            )}
          </div>

          <form onSubmit={submit} className="grid gap-4 lg:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-stone-700">Category</span>
              <select
                required
                value={form.categoryId}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    categoryId: event.target.value,
                  }))
                }
                className="mt-2 h-11 w-full rounded-lg border border-stone-300 px-3"
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-medium text-stone-700">Name</span>
              <input
                required
                value={form.name}
                onChange={(event) =>
                  setForm((current) => ({ ...current, name: event.target.value }))
                }
                className="mt-2 h-11 w-full rounded-lg border border-stone-300 px-3"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-stone-700">Slug</span>
              <input
                value={form.slug}
                onChange={(event) =>
                  setForm((current) => ({ ...current, slug: event.target.value }))
                }
                className="mt-2 h-11 w-full rounded-lg border border-stone-300 px-3"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-stone-700">Price</span>
              <input
                required
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={(event) =>
                  setForm((current) => ({ ...current, price: event.target.value }))
                }
                className="mt-2 h-11 w-full rounded-lg border border-stone-300 px-3"
              />
            </label>
            <label className="block lg:col-span-2">
              <span className="text-sm font-medium text-stone-700">
                Description
              </span>
              <textarea
                required
                rows={3}
                value={form.description}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-2"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-stone-700">Calories</span>
              <input
                type="number"
                min="0"
                value={form.calories}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    calories: event.target.value,
                  }))
                }
                className="mt-2 h-11 w-full rounded-lg border border-stone-300 px-3"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-stone-700">
                Prep minutes
              </span>
              <input
                type="number"
                min="1"
                value={form.prepMinutes}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    prepMinutes: event.target.value,
                  }))
                }
                className="mt-2 h-11 w-full rounded-lg border border-stone-300 px-3"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-stone-700">
                Image URLs
              </span>
              <textarea
                rows={4}
                value={form.imageUrls}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    imageUrls: event.target.value,
                  }))
                }
                className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-2"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-stone-700">
                Ingredients
              </span>
              <textarea
                rows={4}
                value={form.ingredientNames}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    ingredientNames: event.target.value,
                  }))
                }
                className="mt-2 w-full rounded-lg border border-stone-300 px-3 py-2"
              />
            </label>
            <div className="grid gap-3 sm:grid-cols-2 lg:col-span-2">
              <label className="flex items-center gap-3 rounded-lg border border-stone-200 px-3 py-3">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      isFeatured: event.target.checked,
                    }))
                  }
                />
                <span className="text-sm font-medium text-stone-700">
                  Featured
                </span>
              </label>
              <label className="flex items-center gap-3 rounded-lg border border-stone-200 px-3 py-3">
                <input
                  type="checkbox"
                  checked={form.isAvailable}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      isAvailable: event.target.checked,
                    }))
                  }
                />
                <span className="text-sm font-medium text-stone-700">
                  Available
                </span>
              </label>
            </div>
            <button
              type="submit"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-stone-950 px-4 font-semibold text-white hover:bg-[#b5411e] lg:col-span-2"
            >
              {editingId ? (
                <Save size={17} aria-hidden="true" />
              ) : (
                <Plus size={17} aria-hidden="true" />
              )}
              {editingId ? "Save item" : "Add item"}
            </button>
          </form>
        </section>

        <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold text-stone-950">
            Current menu
          </h2>
          <div className="divide-y divide-stone-200">
            {items.map((item) => (
              <div
                key={item.id}
                className="grid gap-4 py-4 sm:grid-cols-[88px_1fr_auto]"
              >
                <div className="relative aspect-square overflow-hidden rounded-lg bg-stone-100">
                  {item.images[0]?.imageUrl ? (
                    <Image
                      src={item.images[0].imageUrl}
                      alt={item.name}
                      fill
                      sizes="88px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-stone-400">
                      <Utensils size={24} aria-hidden="true" />
                    </div>
                  )}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-stone-950">{item.name}</p>
                    {!item.isAvailable && (
                      <span className="rounded-md bg-red-100 px-2 py-1 text-xs font-semibold text-red-800">
                        Unavailable
                      </span>
                    )}
                    {item.isFeatured && (
                      <span className="rounded-md bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-800">
                        Featured
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm text-stone-600">
                    {item.category.name} - {formatCurrency(item.price)}
                  </p>
                  <p className="mt-2 line-clamp-2 text-sm text-stone-600">
                    {item.description}
                  </p>
                </div>
                <div className="flex gap-2 sm:justify-end">
                  <button
                    type="button"
                    onClick={() => editItem(item)}
                    className="grid size-10 place-items-center rounded-lg border border-stone-300 text-stone-600 hover:bg-stone-100"
                    title="Edit item"
                  >
                    <Edit3 size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteItem(item.id)}
                    className="grid size-10 place-items-center rounded-lg border border-stone-300 text-stone-600 hover:bg-red-50 hover:text-red-700"
                    title="Delete item"
                  >
                    <Trash2 size={16} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AdminGate>
  );
}
