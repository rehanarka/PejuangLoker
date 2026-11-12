"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ListFilter, RotateCcw, SlidersHorizontal } from "lucide-react";
import type { CategoryOption, LocationOption } from "@pejuang-loker/shared";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  EMPLOYMENT_TYPE_LABELS,
  EXPERIENCE_LABELS,
  WORK_MODE_LABELS,
} from "@/lib/labels";
import { cn } from "@/lib/utils";

const FILTER_KEYS = [
  "location",
  "workMode",
  "category",
  "employmentType",
  "experienceLevel",
  "salaryMin",
  "postedWithin",
] as const;

function FiltersContent({
  categories,
  locations,
  onNavigate,
}: {
  categories: CategoryOption[];
  locations: LocationOption[];
  onNavigate?: () => void;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [salary, setSalary] = useState(searchParams.get("salaryMin") ?? "");

  function update(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    if (value) params.set(key, value);
    else params.delete(key);
    const query = params.toString();
    router.push(query ? `/jobs?${query}` : "/jobs");
    onNavigate?.();
  }

  function commitSalary() {
    update("salaryMin", salary.replace(/\D/g, ""));
  }

  const activeCount = FILTER_KEYS.filter((key) => searchParams.get(key)).length;

  function reset() {
    const params = new URLSearchParams(searchParams.toString());
    for (const key of FILTER_KEYS) params.delete(key);
    params.delete("page");
    setSalary("");
    const query = params.toString();
    router.push(query ? `/jobs?${query}` : "/jobs");
    onNavigate?.();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold">
          Filter{" "}
          {activeCount > 0 ? (
            <span className="ml-1 rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold text-secondary-foreground">
              {activeCount} aktif
            </span>
          ) : null}
        </p>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground transition hover:text-foreground"
        >
          <RotateCcw className="size-3.5" /> Reset
        </button>
      </div>

      <div className="space-y-3.5">
        <div className="space-y-1.5">
          <Label htmlFor="filter-location">Lokasi</Label>
          <Select
            id="filter-location"
            value={searchParams.get("location") ?? ""}
            onChange={(event) => update("location", event.target.value)}
          >
            <option value="">Semua lokasi</option>
            {locations.map((item) => (
              <option key={`${item.city}-${item.province}`} value={item.city}>
                {item.city} ({item.jobCount})
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="filter-category">Kategori</Label>
          <Select
            id="filter-category"
            value={searchParams.get("category") ?? ""}
            onChange={(event) => update("category", event.target.value)}
          >
            <option value="">Semua kategori</option>
            {categories.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name} ({category.jobCount})
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="filter-work-mode">Tipe kerja</Label>
          <Select
            id="filter-work-mode"
            value={searchParams.get("workMode") ?? ""}
            onChange={(event) => update("workMode", event.target.value)}
          >
            <option value="">Semua tipe</option>
            {Object.entries(WORK_MODE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="filter-employment">Tipe pekerjaan</Label>
          <Select
            id="filter-employment"
            value={searchParams.get("employmentType") ?? ""}
            onChange={(event) => update("employmentType", event.target.value)}
          >
            <option value="">Semua</option>
            {Object.entries(EMPLOYMENT_TYPE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="filter-experience">Pengalaman</Label>
          <Select
            id="filter-experience"
            value={searchParams.get("experienceLevel") ?? ""}
            onChange={(event) => update("experienceLevel", event.target.value)}
          >
            <option value="">Semua level</option>
            {Object.entries(EXPERIENCE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="filter-salary">Gaji minimum</Label>
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-xs text-muted-foreground">
              Rp
            </span>
            <Input
              id="filter-salary"
              type="number"
              min={0}
              step={500000}
              inputMode="numeric"
              value={salary}
              onChange={(event) => setSalary(event.target.value)}
              onBlur={commitSalary}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  commitSalary();
                }
              }}
              placeholder="mis. 3000000"
              className="pl-8"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="filter-posted">Dipublikasikan</Label>
          <Select
            id="filter-posted"
            value={searchParams.get("postedWithin") ?? ""}
            onChange={(event) => update("postedWithin", event.target.value)}
          >
            <option value="">Kapan saja</option>
            <option value="1">24 jam terakhir</option>
            <option value="3">3 hari terakhir</option>
            <option value="7">7 hari terakhir</option>
            <option value="14">14 hari terakhir</option>
            <option value="30">30 hari terakhir</option>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="filter-sort">Urutkan</Label>
          <Select
            id="filter-sort"
            value={searchParams.get("sort") ?? "newest"}
            onChange={(event) => update("sort", event.target.value)}
          >
            <option value="newest">Terbaru</option>
            <option value="deadline">Tenggat terdekat</option>
            <option value="relevance">Relevansi</option>
          </Select>
        </div>
      </div>
    </div>
  );
}

export function JobFilters({
  categories,
  locations,
}: {
  categories: CategoryOption[];
  locations: LocationOption[];
}) {
  const [open, setOpen] = useState(false);
  const searchParams = useSearchParams();
  const activeCount = FILTER_KEYS.filter((key) => searchParams.get(key)).length;

  return (
    <>
      <aside className="hidden lg:block">
        <div className="sticky top-24 rounded-xl border border-border bg-card p-5 shadow-card">
          <FiltersContent categories={categories} locations={locations} />
        </div>
      </aside>

      <div className="lg:hidden">
        <Button
          type="button"
          variant="outline"
          onClick={() => setOpen(true)}
          className={cn("h-10 w-full", activeCount > 0 && "border-primary/40 text-primary")}
        >
          <ListFilter className="size-4" />
          Filter lowongan
          {activeCount > 0 ? (
            <span className="ml-1 rounded-full bg-secondary px-1.5 py-0.5 text-[10px] font-bold text-secondary-foreground">
              {activeCount}
            </span>
          ) : null}
        </Button>
      </div>

      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Filter lowongan"
        description="Pilih filter untuk mempersempit hasil pencarian."
      >
        <div className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">
          <SlidersHorizontal className="size-3.5" /> Perubahan langsung diterapkan.
        </div>
        <FiltersContent
          categories={categories}
          locations={locations}
          onNavigate={() => setOpen(false)}
        />
      </Dialog>
    </>
  );
}
