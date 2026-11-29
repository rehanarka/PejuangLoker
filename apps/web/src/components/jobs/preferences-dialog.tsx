"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Settings2 } from "lucide-react";
import { toast } from "sonner";
import type { MeResponse } from "@pejuang-loker/shared";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { TagListInput } from "@/components/ui/tag-list-input";
import { apiFetch, errorMessage } from "@/lib/api";

export function PreferencesDialog({
  profile,
}: {
  profile: MeResponse["profile"];
}) {
  const [open, setOpen] = useState(false);
  const [jobs, setJobs] = useState<string[]>(profile?.skills ?? []);
  const [locations, setLocations] = useState<string[]>(
    profile?.preferredLocations ?? [],
  );
  const [categories, setCategories] = useState<string[]>(
    profile?.preferredCategories ?? [],
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function save() {
    const keywords = jobs.length > 0 ? jobs : categories;
    if (keywords.length === 0) {
      setError("Isi minimal satu pekerjaan.");
      return;
    }

    setPending(true);
    setError(null);
    try {
      await apiFetch("/me/profile", {
        method: "PATCH",
        body: JSON.stringify({
          skills: jobs,
          preferredLocations: locations,
          preferredCategories: categories,
        }),
      });

      for (const keyword of keywords) {
        await apiFetch("/me/scrape-searches", {
          method: "POST",
          body: JSON.stringify({
            keyword,
            location: locations[0] ?? "",
            pages: 1,
            frequencyHours: 24,
          }),
        });
      }

      toast.success("Preferensi disimpan. Scraping berjalan di latar belakang.");
      setOpen(false);
      router.refresh();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        className="h-10 px-4"
      >
        <Settings2 className="size-4" /> Atur preferensi
      </Button>

      <Dialog
        open={open}
        onOpenChange={setOpen}
        title="Atur preferensi"
        description="Isi pekerjaan, lokasi, dan kategori. Setelah disimpan, scraping langsung berjalan."
      >
        <div className="space-y-4">
          {error ? <Alert variant="error">{error}</Alert> : null}
          <TagListInput
            id="pref-jobs"
            label="Pekerjaan"
            values={jobs}
            onChange={setJobs}
            placeholder="Tambah pekerjaan, mis. Developer"
            hint="Tambahkan satu atau beberapa pekerjaan yang dicari."
          />
          <TagListInput
            id="pref-locations"
            label="Lokasi"
            values={locations}
            onChange={setLocations}
            placeholder="Tambah kota, mis. Jakarta"
            hint="Kosongkan untuk memakai kota-kota besar."
          />
          <TagListInput
            id="pref-categories"
            label="Kategori"
            values={categories}
            onChange={setCategories}
            placeholder="Tambah kategori, mis. Teknologi Informasi"
            hint="Opsional, dipakai sebagai cadangan kata kunci."
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setOpen(false)}
            >
              Batal
            </Button>
            <Button type="button" onClick={save} disabled={pending}>
              {pending ? <Loader2 className="size-4 animate-spin" /> : null}
              Simpan & scrape
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}
