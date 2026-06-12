"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock, MapPin, Phone } from "lucide-react";
import { useEffect, useState } from "react";
import { MenuCard } from "@/components/menu-card";
import { MenuItem, RestaurantSettings } from "@/lib/client-types";

export default function Home() {
  const [settings, setSettings] = useState<RestaurantSettings | null>(null);
  const [featured, setFeatured] = useState<MenuItem[]>([]);

  useEffect(() => {
    Promise.all([
      fetch("/api/settings").then((response) => response.json()),
      fetch("/api/menu-items?featured=true&available=true").then((response) =>
        response.json(),
      ),
    ])
      .then(([settingsData, itemsData]) => {
        setSettings(settingsData.settings);
        setFeatured(itemsData.items ?? []);
      })
      .catch(() => {
        setFeatured([]);
      });
  }, []);

  const heroImage =
    settings?.heroImageUrl ??
    "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1600&q=80";

  return (
    <main className="flex-1">
      <section className="relative min-h-[560px] overflow-hidden bg-stone-950">
        <Image
          src={heroImage}
          alt="Dining room with plated food"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(16,12,9,0.88),rgba(16,12,9,0.35),rgba(16,12,9,0.08))]" />
        <div className="relative mx-auto flex min-h-[560px] max-w-7xl items-center px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl text-white">
            <p className="mb-4 inline-flex rounded-md bg-[#f3c969] px-3 py-1 text-sm font-semibold text-stone-950">
              Online ordering open
            </p>
            <h1 className="text-5xl font-bold leading-tight sm:text-6xl lg:text-7xl">
              {settings?.restaurantName ?? "Fire Table Kitchen"}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-stone-100">
              Fresh plates, stone-fired pizzas, and chef-built bowls ready for
              pickup or delivery.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/menu"
                className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#b5411e] px-5 font-semibold text-white hover:bg-[#943515]"
              >
                Order now
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <Link
                href="/track"
                className="inline-flex h-12 items-center rounded-lg border border-white/45 px-5 font-semibold text-white hover:bg-white/10"
              >
                Track order
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-stone-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-4 px-4 py-5 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 text-sm text-stone-700">
            <MapPin className="text-[#157f62]" size={18} aria-hidden="true" />
            {settings?.addressLine ?? "118 Cedar Avenue, Philadelphia, PA"}
          </div>
          <div className="flex items-center gap-3 text-sm text-stone-700">
            <Phone className="text-[#157f62]" size={18} aria-hidden="true" />
            {settings?.phone ?? "555-0199"}
          </div>
          <div className="flex items-center gap-3 text-sm text-stone-700">
            <Clock className="text-[#157f62]" size={18} aria-hidden="true" />
            Fri-Sat 11:00 AM - 10:30 PM
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-[#157f62]">
              Featured
            </p>
            <h2 className="mt-2 text-3xl font-bold text-stone-950">
              Kitchen favorites
            </h2>
          </div>
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 font-semibold text-[#b5411e] hover:text-stone-950"
          >
            Full menu
            <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>

        {featured.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.slice(0, 4).map((item) => (
              <MenuCard key={item.id} item={item} />
            ))}
          </div>
        ) : (
          <div className="rounded-lg border border-dashed border-stone-300 bg-white p-8 text-center text-stone-600">
            Menu data will appear after running the database seed.
          </div>
        )}
      </section>
    </main>
  );
}
