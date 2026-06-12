"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { KeyRound, Loader2 } from "lucide-react";
import { SessionUser } from "@/lib/client-types";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const formData = new FormData(event.currentTarget);

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: String(formData.get("email")),
        password: String(formData.get("password")),
      }),
    });
    const data = (await response.json()) as {
      user?: SessionUser;
      error?: string;
    };
    setLoading(false);

    if (!response.ok || !data.user) {
      setError(data.error ?? "Login failed.");
      return;
    }

    if (data.user.role !== "ADMIN") {
      await fetch("/api/auth/logout", { method: "POST" });
      setError("Admin access required.");
      return;
    }

    router.push("/admin");
    router.refresh();
  }

  return (
    <main className="mx-auto grid min-h-[70vh] w-full max-w-md place-items-center px-4 py-10">
      <section className="w-full rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
        <div className="mb-5 flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-lg bg-stone-950 text-white">
            <KeyRound size={18} aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-[#157f62]">
              Admin
            </p>
            <h1 className="text-2xl font-bold text-stone-950">Login</h1>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={submit} className="space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-stone-700">Email</span>
            <input
              required
              name="email"
              type="email"
              className="mt-2 h-11 w-full rounded-lg border border-stone-300 px-3"
              defaultValue="admin@firetable.test"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-stone-700">Password</span>
            <input
              required
              name="password"
              type="password"
              className="mt-2 h-11 w-full rounded-lg border border-stone-300 px-3"
              defaultValue="Admin123!"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#b5411e] px-4 font-semibold text-white hover:bg-[#943515] disabled:bg-stone-300"
          >
            {loading && <Loader2 className="animate-spin" size={17} aria-hidden="true" />}
            Login
          </button>
        </form>
      </section>
    </main>
  );
}
