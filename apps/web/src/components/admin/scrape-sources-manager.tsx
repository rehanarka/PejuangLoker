"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  ExternalLink,
  Globe2,
  Loader2,
  Pause,
  Play,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import type { ScrapeSourceRecord } from "@pejuang-loker/shared";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { apiFetch, errorMessage } from "@/lib/api";
import { formatDateTime, formatRelative } from "@/lib/format";
import { SCRAPE_STATUS_LABELS, SCRAPE_STATUS_STYLES } from "@/lib/labels";
import { cn } from "@/lib/utils";

const FREQUENCIES = [
  { value: "6", label: "Setiap 6 jam" },
  { value: "12", label: "Setiap 12 jam" },
  { value: "24", label: "Setiap 24 jam" },
  { value: "48", label: "Setiap 2 hari" },
  { value: "72", label: "Setiap 3 hari" },
];

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

export function ScrapeSourcesManager({
  sources,
  scope = "admin",
}: {
  sources: ScrapeSourceRecord[];
  scope?: "admin" | "user";
}) {
  const [url, setUrl] = useState("");
  const [label, setLabel] = useState("");
  const [mode, setMode] = useState<"LISTING" | "SINGLE_URL">("LISTING");
  const [frequency, setFrequency] = useState("24");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ScrapeSourceRecord | null>(
    null,
  );
  const router = useRouter();
  const apiBase =
    scope === "admin" ? "/admin/scrape-sources" : "/me/scrape-sources";
  const frequencies =
    scope === "user"
      ? FREQUENCIES.filter((item) => Number(item.value) >= 12)
      : FREQUENCIES;

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending("create");
    setError(null);

    try {
      await apiFetch(apiBase, {
        method: "POST",
        body: JSON.stringify({
          url: url.trim(),
          label: label.trim() || undefined,
          mode,
          frequencyHours: Number(frequency),
        }),
      });
      toast.success(
        "Sumber scraping ditambahkan. Proses pertama masuk antrean.",
      );
      setUrl("");
      setLabel("");
      router.refresh();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setPending(null);
    }
  }

  async function run(source: ScrapeSourceRecord) {
    setPending(source.id);
    try {
      await apiFetch(`${apiBase}/${source.id}/run`, {
        method: "POST",
      });
      toast.success("Scraping dimasukkan ke antrean.");
      router.refresh();
    } catch (caught) {
      toast.error(errorMessage(caught));
    } finally {
      setPending(null);
    }
  }

  async function toggle(source: ScrapeSourceRecord) {
    setPending(source.id);
    try {
      await apiFetch(`${apiBase}/${source.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          status: source.status === "PAUSED" ? "ACTIVE" : "PAUSED",
        }),
      });
      toast.success(
        source.status === "PAUSED" ? "Sumber diaktifkan." : "Sumber dijeda.",
      );
      router.refresh();
    } catch (caught) {
      toast.error(errorMessage(caught));
    } finally {
      setPending(null);
    }
  }

  async function remove(source: ScrapeSourceRecord) {
    setPending(source.id);
    try {
      await apiFetch(`${apiBase}/${source.id}`, {
        method: "DELETE",
      });
      toast.success("Sumber scraping dihapus.");
      setDeleteTarget(null);
      router.refresh();
    } catch (caught) {
      toast.error(errorMessage(caught));
    } finally {
      setPending(null);
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="size-4 text-primary" /> Tambah sumber
          </CardTitle>
          <CardDescription>
            {scope === "user"
              ? "Tempel URL halaman daftar lowongan. Hanya lowongan yang cocok dengan lokasi, skill, atau kategori di profilmu yang disimpan. Maksimal 3 referensi."
              : "Tempel URL halaman daftar lowongan atau satu URL detail. Worker mengambil link lowongan dari listing, memeriksa robots.txt, dan menyimpan ringkasan + tautan sumber."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error ? <Alert variant="error">{error}</Alert> : null}

          <form
            onSubmit={create}
            className="grid gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_140px_140px_auto]"
          >
            <div className="space-y-1.5">
              <Label htmlFor="scrape-url">URL referensi</Label>
              <Input
                id="scrape-url"
                type="url"
                required
                value={url}
                onChange={(event) => setUrl(event.target.value)}
                placeholder="https://sumber.id/lowongan/..."
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="scrape-label">Label (opsional)</Label>
              <Input
                id="scrape-label"
                value={label}
                onChange={(event) => setLabel(event.target.value)}
                placeholder="Mis. Karier PT Maju"
                maxLength={120}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="scrape-mode">Jenis</Label>
              <Select
                id="scrape-mode"
                value={mode}
                onChange={(event) =>
                  setMode(event.target.value as "LISTING" | "SINGLE_URL")
                }
              >
                <option value="LISTING">Halaman daftar</option>
                <option value="SINGLE_URL">Satu detail</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="scrape-frequency">Jadwal</Label>
              <Select
                id="scrape-frequency"
                value={frequency}
                onChange={(event) => setFrequency(event.target.value)}
              >
                {frequencies.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </Select>
            </div>
            <Button
              type="submit"
              disabled={pending !== null}
              className="h-10 self-end px-4"
            >
              {pending === "create" ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Plus className="size-4" />
              )}
              Tambah
            </Button>
          </form>

          <Alert variant="info" title="Batasan yang diterapkan">
            {scope === "user"
              ? "Sistem hanya menyimpan lowongan yang cocok dengan preferensi profilmu. URL duplikat dibersihkan, dan hasil yang mirip dengan lowongan lain ditandai agar tidak tampil dua kali. Referensi berjalan maksimal setiap 12 jam."
              : "Hanya halaman publik dengan data JobPosting yang diproses. Hasil langsung aktif. Sistem menghormati robots.txt, memakai user-agent jelas, dan tidak melewati login/CAPTCHA. LinkedIn, JobStreet, dan Glints diblokir karena ToS mereka; gunakan API resmi atau izin tertulis."}
          </Alert>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe2 className="size-4 text-primary" /> Sumber terdaftar
          </CardTitle>
          <CardDescription>
            {sources.length} sumber. Scraper berjalan otomatis setiap jam untuk
            sumber yang sudah jatuh tempo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {sources.length === 0 ? (
            <EmptyState
              icon={<Globe2 className="size-5" />}
              title="Belum ada sumber scraping"
              description="Tambahkan URL halaman lowongan di atas untuk mulai memantau sumber secara berkala."
              className="border-0 bg-transparent py-8"
            />
          ) : (
            <div className="divide-y divide-border">
              {sources.map((source) => (
                <div
                  key={source.id}
                  className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 lg:flex-row lg:items-start"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold">
                        {source.label ?? hostOf(source.url)}
                      </p>
                      <Badge className={SCRAPE_STATUS_STYLES[source.status]}>
                        {SCRAPE_STATUS_LABELS[source.status]}
                      </Badge>
                      <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">
                        {source.mode === "LISTING" ? "Listing" : "Detail"}
                      </span>
                      {scope === "admin" && source.lastJobId ? (
                        <Link
                          href={`/admin/jobs/${source.lastJobId}`}
                          className="text-[11px] font-medium text-primary hover:underline"
                        >
                          Lihat lowongan
                        </Link>
                      ) : null}
                    </div>

                    <a
                      href={source.url}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="mt-1 inline-flex max-w-full items-center gap-1 truncate text-xs text-muted-foreground hover:text-foreground"
                    >
                      {source.url}
                      <ExternalLink className="size-3 shrink-0" />
                    </a>

                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
                      <span>Jadwal: setiap {source.frequencyHours} jam</span>
                      <span>
                        Terakhir:{" "}
                        {source.lastRunAt
                          ? formatRelative(source.lastRunAt)
                          : "belum pernah"}
                      </span>
                      <span>
                        Berikutnya: {formatDateTime(source.nextRunAt)}
                      </span>
                      <span>
                        Ditemukan {source.lastFound} · disimpan{" "}
                        {source.lastImported} · dilewati {source.lastSkipped}
                      </span>
                      <span>
                        Sukses {source.successCount} · gagal{" "}
                        {source.failureCount}
                      </span>
                      {scope === "admin" && source.createdByEmail ? (
                        <span>Oleh {source.createdByEmail}</span>
                      ) : null}
                    </div>

                    {source.lastError ? (
                      <p className="mt-2 line-clamp-2 rounded-lg bg-destructive/5 px-2.5 py-2 text-[11px] text-destructive">
                        {source.lastError}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={pending !== null || source.status === "PAUSED"}
                      onClick={() => run(source)}
                    >
                      {pending === source.id ? (
                        <Loader2 className="size-3.5 animate-spin" />
                      ) : (
                        <Play className="size-3.5" />
                      )}
                      Jalankan
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={pending !== null}
                      onClick={() => toggle(source)}
                    >
                      {source.status === "PAUSED" ? (
                        <Play className="size-3.5" />
                      ) : (
                        <Pause className="size-3.5" />
                      )}
                      {source.status === "PAUSED" ? "Aktifkan" : "Jeda"}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={pending !== null}
                      onClick={() => setDeleteTarget(source)}
                      className={cn(
                        "text-muted-foreground hover:text-destructive",
                      )}
                    >
                      <Trash2 className="size-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Hapus sumber scraping"
        description={
          deleteTarget
            ? `Hapus sumber ${hostOf(deleteTarget.url)} dari daftar scraping?`
            : ""
        }
        confirmLabel="Hapus"
        destructive
        pending={pending === deleteTarget?.id}
        onConfirm={async () => {
          if (deleteTarget) await remove(deleteTarget);
        }}
      />
    </div>
  );
}
