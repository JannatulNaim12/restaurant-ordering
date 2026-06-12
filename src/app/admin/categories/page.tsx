"use client";

import { FormEvent, useEffect, useState } from "react";
import { Edit3, Plus, Save, Trash2, X } from "lucide-react";
import { AdminGate } from "@/components/admin-gate";
import { Category } from "@/lib/client-types";

type CategoryForm = {
  name: string;
  slug: string;
  description: string;
  sortOrder: string;
  isActive: boolean;
};

const emptyForm: CategoryForm = {
  name: "",
  slug: "",
  description: "",
  sortOrder: "0",
  isActive: true,
};

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<CategoryForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function loadCategories() {
    fetch("/api/categories")
      .then((response) => response.json())
      .then((data: { categories: Category[] }) => setCategories(data.categories))
      .catch(() => setError("Categories could not be loaded."));
  }

  useEffect(() => {
    loadCategories();
  }, []);

  function editCategory(category: Category) {
    setEditingId(category.id);
    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description ?? "",
      sortOrder: String(category.sortOrder),
      isActive: category.isActive,
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    const response = await fetch(
      editingId ? `/api/categories/${editingId}` : "/api/categories",
      {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          sortOrder: Number(form.sortOrder),
        }),
      },
    );
    const data = (await response.json()) as { error?: string };

    if (!response.ok) {
      setError(data.error ?? "Category could not be saved.");
      return;
    }

    setMessage(editingId ? "Category updated." : "Category created.");
    resetForm();
    loadCategories();
  }

  async function deleteCategory(id: string) {
    setError("");
    setMessage("");
    const response = await fetch(`/api/categories/${id}`, { method: "DELETE" });
    const data = (await response.json()) as { error?: string };

    if (!response.ok) {
      setError(data.error ?? "Category could not be deleted.");
      return;
    }

    setMessage("Category deleted.");
    loadCategories();
  }

  return (
    <AdminGate>
      <div className="space-y-6">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-[#157f62]">
            Admin
          </p>
          <h1 className="mt-2 text-4xl font-bold text-stone-950">
            Categories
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
              {editingId ? "Edit category" : "Add category"}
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
            <label className="block lg:col-span-2">
              <span className="text-sm font-medium text-stone-700">
                Description
              </span>
              <input
                value={form.description}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    description: event.target.value,
                  }))
                }
                className="mt-2 h-11 w-full rounded-lg border border-stone-300 px-3"
              />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-stone-700">
                Sort order
              </span>
              <input
                type="number"
                min="0"
                value={form.sortOrder}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    sortOrder: event.target.value,
                  }))
                }
                className="mt-2 h-11 w-full rounded-lg border border-stone-300 px-3"
              />
            </label>
            <label className="flex items-center gap-3 self-end rounded-lg border border-stone-200 px-3 py-3">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    isActive: event.target.checked,
                  }))
                }
              />
              <span className="text-sm font-medium text-stone-700">Active</span>
            </label>
            <button
              type="submit"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-stone-950 px-4 font-semibold text-white hover:bg-[#b5411e] lg:col-span-2"
            >
              {editingId ? (
                <Save size={17} aria-hidden="true" />
              ) : (
                <Plus size={17} aria-hidden="true" />
              )}
              {editingId ? "Save category" : "Add category"}
            </button>
          </form>
        </section>

        <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-xl font-semibold text-stone-950">
            Current categories
          </h2>
          <div className="divide-y divide-stone-200">
            {categories.map((category) => (
              <div
                key={category.id}
                className="flex flex-wrap items-center justify-between gap-4 py-4"
              >
                <div>
                  <p className="font-semibold text-stone-950">{category.name}</p>
                  <p className="mt-1 text-sm text-stone-600">
                    /{category.slug} - {category._count?.menuItems ?? 0} items
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => editCategory(category)}
                    className="grid size-10 place-items-center rounded-lg border border-stone-300 text-stone-600 hover:bg-stone-100"
                    title="Edit category"
                  >
                    <Edit3 size={16} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCategory(category.id)}
                    className="grid size-10 place-items-center rounded-lg border border-stone-300 text-stone-600 hover:bg-red-50 hover:text-red-700"
                    title="Delete category"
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
