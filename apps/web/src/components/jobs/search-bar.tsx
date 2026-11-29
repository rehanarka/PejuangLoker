"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { MapPin, RotateCcw, Search } from "lucide-react";
import type { LocationOption } from "@pejuang-loker/shared";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { WORK_MODE_LABELS } from "@/lib/labels";

export function SearchBar({
  locations,
  initialQ = "",
  initialLocation = "",
  initialWorkMode = "",
}: {
  locations: LocationOption[];
  initialQ?: string;
  initialLocation?: string;
  initialWorkMode?: string;
}) {
  const [q, setQ] = useState(initialQ);
  const [location, setLocation] = useState(initialLocation);
  const [workMode, setWorkMode] = useState(initialWorkMode);
  const router = useRouter();
  const searchParams = useSearchParams();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");

    const values: [string, string][] = [
      ["q", q],
      ["location", location],
      ["workMode", workMode],
    ];

    for (const [key, value] of values) {
      if (value.trim()) params.set(key, value.trim());
      else params.delete(key);
    }

    const query = params.toString();
    router.push(query ? `/jobs?${query}` : "/jobs");
  }

  function reset() {
    setQ("");
    setLocation("");
    setWorkMode("");
    router.push("/jobs");
  }

  return (
    <form
      onSubmit={submit}
      role="search"
      aria-label="Pencarian lowongan"
      className="rounded-[22px] border border-border bg-card p-2.5 shadow-popover"
    >
      <div className="grid gap-2 md:grid-cols-[1.6fr_1fr_0.8fr_auto]">
        <label className="relative block">
          <span className="sr-only">Kata kunci, posisi, atau perusahaan</span>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder="Posisi, skill, atau perusahaan"
            className="h-11 rounded-full border-transparent bg-surface-soft pl-9 focus-visible:bg-card"
          />
        </label>

        <div className="relative">
          <label htmlFor="search-location" className="sr-only">
            Lokasi kerja
          </label>
          {locations.length > 0 ? (
            <Select
              id="search-location"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              className="h-11 rounded-full border-transparent bg-surface-soft focus-visible:bg-card"
            >
              <option value="">Semua lokasi</option>
              {locations.map((item) => (
                <option key={`${item.city}-${item.province}`} value={item.city}>
                  {item.city} ({item.jobCount})
                </option>
              ))}
            </Select>
          ) : (
            <div className="relative">
              <MapPin
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                value={location}
                onChange={(event) => setLocation(event.target.value)}
                placeholder="Kota atau provinsi"
                className="h-11 rounded-full border-transparent bg-surface-soft pl-9 focus-visible:bg-card"
              />
            </div>
          )}
        </div>

        <div>
          <label htmlFor="search-work-mode" className="sr-only">
            Tipe kerja
          </label>
          <Select
            id="search-work-mode"
            value={workMode}
            onChange={(event) => setWorkMode(event.target.value)}
            className="h-11 rounded-full border-transparent bg-surface-soft focus-visible:bg-card"
          >
            <option value="">Semua tipe</option>
            {Object.entries(WORK_MODE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex gap-2">
          <Button
            type="submit"
            className="h-11 flex-1 px-4 shadow-sm hover:-translate-y-px"
          >
            <Search className="size-4" aria-hidden="true" />
            Cari
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-lg"
            onClick={reset}
            aria-label="Reset pencarian"
            className="h-11 w-11 shrink-0"
          >
            <RotateCcw className="size-4" />
          </Button>
        </div>
      </div>
    </form>
  );
}
