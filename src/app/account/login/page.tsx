"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Loader2, LogIn, UserPlus } from "lucide-react";
import { SessionUser } from "@/lib/client-types";

type Mode = "login" | "register";

export default function AccountLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(event.currentTarget);
    const payload =
      mode === "login"
        ? {
            email: String(formData.get("email")),
            password: String(formData.get("password")),
          }
        : {
            firstName: String(formData.get("firstName")),
            lastName: String(formData.get("lastName")),
            email: String(formData.get("email")),
            phone: String(formData.get("phone")),
            password: String(formData.get("password")),
          };

    const response = await fetch(
      mode === "login" ? "/api/auth/login" : "/api/auth/register",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
    const data = (await response.json()) as {
      user?: SessionUser;
      error?: string;
    };
    setLoading(false);

    if (!response.ok || !data.user) {
      setError(data.error ?? "Authentication failed.");
      return;
    }

    router.push(data.user.role === "ADMIN" ? "/admin" : "/menu");
    router.refresh();
  }

  return (
    <main className="mx-auto grid w-full max-w-5xl flex-1 items-center px-4 py-10 sm:px-6 lg:grid-cols-[1fr_420px] lg:gap-10 lg:px-8">
      <section className="hidden lg:block">
        <p className="text-sm font-semibold uppercase tracking-wide text-[#157f62]">
          Account
        </p>
        <h1 className="mt-3 text-5xl font-bold leading-tight text-stone-950">
          Faster checkout for regulars.
        </h1>
        <p className="mt-5 max-w-lg text-lg leading-8 text-stone-600">
          Save your customer profile while keeping admin access separate and
          protected.
        </p>
      </section>

      <section className="rounded-lg border border-stone-200 bg-white p-5 shadow-sm">
        <div className="grid grid-cols-2 gap-2 rounded-lg bg-stone-100 p-1">
          {(["login", "register"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setMode(option)}
              className={`inline-flex h-10 items-center justify-center gap-2 rounded-md text-sm font-semibold ${
                mode === option
                  ? "bg-white text-stone-950 shadow-sm"
                  : "text-stone-600"
              }`}
            >
              {option === "login" ? (
                <LogIn size={16} aria-hidden="true" />
              ) : (
                <UserPlus size={16} aria-hidden="true" />
              )}
              {option === "login" ? "Login" : "Register"}
            </button>
          ))}
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={submit} className="mt-5 space-y-4">
          {mode === "register" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-stone-700">
                  First name
                </span>
                <input
                  required
                  name="firstName"
                  className="mt-2 h-11 w-full rounded-lg border border-stone-300 px-3"
                />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-stone-700">
                  Last name
                </span>
                <input
                  required
                  name="lastName"
                  className="mt-2 h-11 w-full rounded-lg border border-stone-300 px-3"
                />
              </label>
            </div>
          )}
          <label className="block">
            <span className="text-sm font-medium text-stone-700">Email</span>
            <input
              required
              name="email"
              type="email"
              className="mt-2 h-11 w-full rounded-lg border border-stone-300 px-3"
            />
          </label>
          {mode === "register" && (
            <label className="block">
              <span className="text-sm font-medium text-stone-700">Phone</span>
              <input
                required
                name="phone"
                className="mt-2 h-11 w-full rounded-lg border border-stone-300 px-3"
              />
            </label>
          )}
          <label className="block">
            <span className="text-sm font-medium text-stone-700">Password</span>
            <input
              required
              name="password"
              type="password"
              minLength={mode === "register" ? 8 : 6}
              className="mt-2 h-11 w-full rounded-lg border border-stone-300 px-3"
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-stone-950 px-4 font-semibold text-white hover:bg-[#b5411e] disabled:bg-stone-300"
          >
            {loading && <Loader2 className="animate-spin" size={17} aria-hidden="true" />}
            {mode === "login" ? "Login" : "Create account"}
          </button>
        </form>
      </section>
    </main>
  );
}
