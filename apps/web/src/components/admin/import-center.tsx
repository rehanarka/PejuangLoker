"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
import type {
  ImportBatchRecord,
  ImportRowPreview,
  ImportStatus,
} from "@pejuang-loker/shared";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { apiFetch, errorMessage } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import {
  IMPORT_ROW_STATUS_LABELS,
  IMPORT_ROW_STATUS_STYLES,
  IMPORT_STATUS_LABELS,
} from "@/lib/labels";
import { cn } from "@/lib/utils";

const TEMPLATE_HEADER =
  "title,company,company_website,city,province,work_mode,employment_type,experience_level,category,salary_min,salary_max,description,requirements,benefits,skills,source_name,source_url,deadline,published_at";

const COLUMNS = [
  ["title", "Wajib. Judul posisi."],
  ["company", "Wajib. Nama perusahaan."],
  ["company_website", "Opsional. URL website perusahaan."],
  ["city", "Wajib. Kota tempat kerja."],
  ["province", "Opsional. Provinsi."],
  ["work_mode", "onsite | hybrid | remote. Default onsite."],
  ["employment_type", "full_time | part_time | contract | internship | freelance."],
  ["experience_level", "entry | junior | mid | senior | lead."],
  ["category", "Opsional. Nama kategori."],
  ["salary_min / salary_max", "Opsional. Angka rupiah tanpa titik."],
  ["description", "Wajib, minimal 20 karakter."],
  ["requirements / benefits / skills", "Pisahkan item dengan | atau baris baru di dalam sel."],
  ["source_name", "Opsional. Nama sumber."],
  ["source_url", "Wajib. URL sumber asli lowongan."],
  ["deadline / published_at", "Opsional. Format YYYY-MM-DD."],
];

const importStatusStyles: Record<ImportStatus, string> = {
  DRAFT: "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
  PROCESSING: "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950 dark:text-sky-300",
  COMPLETED: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300",
  FAILED: "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300",
};

function rowValue(row: ImportRowPreview, key: string): string {
  const value = row.data?.[key];
  return value === undefined || value === null ? "" : String(value);
}

export function ImportCenter({ batches }: { batches: ImportBatchRecord[] }) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<ImportBatchRecord | null>(null);
  const [loading, setLoading] = useState<"upload" | "commit" | "view" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) {
      setError("Pilih file CSV terlebih dahulu.");
      return;
    }

    setLoading("upload");
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      const batch = await apiFetch<ImportBatchRecord>("/admin/imports", {
        method: "POST",
        body: formData,
      });
      setPreview(batch);
      toast.success(
        `Preview siap: ${batch.validRows} baris valid, ${batch.failedRows} perlu diperbaiki.`,
      );
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
      router.refresh();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setLoading(null);
    }
  }

  async function commit() {
    if (!preview) return;
    setLoading("commit");
    setError(null);

    try {
      const batch = await apiFetch<ImportBatchRecord>(
        `/admin/imports/${preview.id}/commit`,
        { method: "POST" },
      );
      setPreview(batch);
      toast.success(
        `Commit selesai: ${batch.importedRows} lowongan masuk sebagai menunggu moderasi.`,
      );
      router.refresh();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setLoading(null);
    }
  }

  async function viewBatch(id: string) {
    setLoading("view");
    setError(null);
    try {
      const batch = await apiFetch<ImportBatchRecord>(`/admin/imports/${id}`);
      setPreview(batch);
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setLoading(null);
    }
  }

  function downloadTemplate() {
    const blob = new Blob([`${TEMPLATE_HEADER}\n`], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "template-pejuanglokal.csv";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UploadCloud className="size-4 text-primary" /> Unggah & preview
          </CardTitle>
          <CardDescription>
            File maksimal 2 MB dan 500 baris. Preview tidak langsung mempublikasikan
            lowongan.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {error ? <Alert variant="error">{error}</Alert> : null}

          <form onSubmit={upload} className="flex flex-col gap-2 sm:flex-row">
            <Input
              ref={fileRef}
              type="file"
              accept=".csv,text/csv"
              onChange={(event) => setFile(event.target.files?.[0] ?? null)}
              className="h-11 flex-1 py-2"
              aria-label="Pilih file CSV"
            />
            <Button
              type="submit"
              disabled={loading !== null}
              className="h-11 px-4"
            >
              {loading === "upload" ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <UploadCloud className="size-4" />
              )}
              Unggah & preview
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={downloadTemplate}
              className="h-11 px-3"
            >
              <Download className="size-4" /> Template
            </Button>
          </form>

          {preview ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-muted/40 p-3 text-xs">
                <Badge className={importStatusStyles[preview.status]}>
                  {IMPORT_STATUS_LABELS[preview.status]}
                </Badge>
                <span className="font-medium">{preview.filename}</span>
                <span className="text-muted-foreground">
                  {preview.totalRows} baris · {preview.validRows} valid ·{" "}
                  {preview.failedRows} gagal · {preview.importedRows} terimpor
                </span>
                {preview.status === "DRAFT" ? (
                  <Button
                    type="button"
                    size="sm"
                    onClick={commit}
                    disabled={loading !== null || preview.validRows === 0}
                    className="ml-auto"
                  >
                    {loading === "commit" ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="size-3.5" />
                    )}
                    Commit {preview.validRows} baris valid
                  </Button>
                ) : null}
              </div>

              {preview.status === "DRAFT" ? (
                <Alert variant="info">
                  Lowongan hasil impor akan dibuat sebagai <strong>Menunggu moderasi</strong>.
                  Tinjau di Kelola Lowongan sebelum mengaktifkan.
                </Alert>
              ) : null}

              {preview.rows && preview.rows.length > 0 ? (
                <div className="max-h-96 overflow-auto rounded-lg border border-border">
                  <table className="w-full min-w-[760px] text-left text-xs">
                    <thead className="sticky top-0 border-b border-border bg-muted text-muted-foreground">
                      <tr>
                        <th scope="col" className="px-3 py-2 font-medium">Baris</th>
                        <th scope="col" className="px-3 py-2 font-medium">Judul</th>
                        <th scope="col" className="px-3 py-2 font-medium">Perusahaan</th>
                        <th scope="col" className="px-3 py-2 font-medium">Kota</th>
                        <th scope="col" className="px-3 py-2 font-medium">Status</th>
                        <th scope="col" className="px-3 py-2 font-medium">Error</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {preview.rows.map((row) => (
                        <tr key={row.id} className="align-top">
                          <td className="px-3 py-2 text-muted-foreground">{row.rowNumber}</td>
                          <td className="max-w-52 truncate px-3 py-2 font-medium">
                            {rowValue(row, "title") || "-"}
                          </td>
                          <td className="max-w-40 truncate px-3 py-2">
                            {rowValue(row, "company") || "-"}
                          </td>
                          <td className="px-3 py-2">{rowValue(row, "city") || "-"}</td>
                          <td className="px-3 py-2">
                            <Badge className={cn(IMPORT_ROW_STATUS_STYLES[row.status])}>
                              {IMPORT_ROW_STATUS_LABELS[row.status]}
                            </Badge>
                          </td>
                          <td className="max-w-64 px-3 py-2 text-[11px] text-destructive">
                            {row.errors.length > 0 ? row.errors.join("; ") : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet className="size-4 text-primary" /> Riwayat impor
          </CardTitle>
          <CardDescription>20 batch terakhir.</CardDescription>
        </CardHeader>
        <CardContent>
          {batches.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-xs">
                <thead className="border-b border-border text-muted-foreground">
                  <tr>
                    <th scope="col" className="px-2 py-2 font-medium">File</th>
                    <th scope="col" className="px-2 py-2 font-medium">Status</th>
                    <th scope="col" className="px-2 py-2 font-medium">Baris</th>
                    <th scope="col" className="px-2 py-2 font-medium">Terimpor</th>
                    <th scope="col" className="px-2 py-2 font-medium">Dibuat</th>
                    <th scope="col" className="px-2 py-2 text-right font-medium">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {batches.map((batch) => (
                    <tr key={batch.id}>
                      <td className="max-w-64 truncate px-2 py-2 font-medium">{batch.filename}</td>
                      <td className="px-2 py-2">
                        <Badge className={importStatusStyles[batch.status]}>
                          {IMPORT_STATUS_LABELS[batch.status]}
                        </Badge>
                      </td>
                      <td className="px-2 py-2 text-muted-foreground">
                        {batch.totalRows} ({batch.failedRows} gagal)
                      </td>
                      <td className="px-2 py-2">{batch.importedRows}</td>
                      <td className="px-2 py-2 text-muted-foreground">
                        {formatDateTime(batch.createdAt)}
                      </td>
                      <td className="px-2 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => viewBatch(batch.id)}
                          disabled={loading !== null}
                          className="text-xs font-medium text-primary hover:underline disabled:opacity-50"
                        >
                          Lihat detail
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Belum ada batch impor.
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Format CSV</CardTitle>
          <CardDescription>
            Urutan kolom bebas selama header sesuai. Kolom wajib: title, company, city,
            description, source_url.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-x-6 gap-y-2 text-xs sm:grid-cols-2">
            {COLUMNS.map(([column, description]) => (
              <div key={column} className="flex gap-2">
                <dt className="w-44 shrink-0 font-mono font-medium text-foreground">
                  {column}
                </dt>
                <dd className="text-muted-foreground">{description}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </div>
  );
}
