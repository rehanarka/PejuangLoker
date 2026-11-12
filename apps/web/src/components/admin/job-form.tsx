"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import {
  JOB_STATUSES,
  type AdminCompanyOption,
  type CategoryOption,
  type JobDetail,
  type JobStatus,
} from "@pejuang-loker/shared";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, errorMessage } from "@/lib/api";
import {
  EMPLOYMENT_TYPE_LABELS,
  EXPERIENCE_LABELS,
  JOB_STATUS_LABELS,
  WORK_MODE_LABELS,
} from "@/lib/labels";

function lines(value: string): string[] {
  return value
    .split(/\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function commaList(value: string): string[] {
  return value
    .split(/[,\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function dateInput(value: string | null): string {
  return value ? value.slice(0, 10) : "";
}

export function JobForm({
  companies,
  categories,
  initial,
  jobId,
  onSuccess,
  compact = false,
}: {
  companies: AdminCompanyOption[];
  categories: CategoryOption[];
  initial?: JobDetail;
  jobId?: string;
  onSuccess?: () => void;
  compact?: boolean;
}) {
  const isEdit = Boolean(jobId && initial);
  const [companyId, setCompanyId] = useState(initial?.company.id ?? "");
  const [companyName, setCompanyName] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState(
    initial?.company.website ?? "",
  );
  const [categoryId, setCategoryId] = useState(initial?.category?.id ?? "");
  const [categoryName, setCategoryName] = useState("");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [city, setCity] = useState(initial?.locationCity ?? "");
  const [province, setProvince] = useState(initial?.locationProvince ?? "");
  const [workMode, setWorkMode] = useState(initial?.workMode ?? "ONSITE");
  const [employmentType, setEmploymentType] = useState(
    initial?.employmentType ?? "FULL_TIME",
  );
  const [experienceLevel, setExperienceLevel] = useState(
    initial?.experienceLevel ?? "ENTRY",
  );
  const [salaryMin, setSalaryMin] = useState(
    initial?.salaryMin != null ? String(initial.salaryMin) : "",
  );
  const [salaryMax, setSalaryMax] = useState(
    initial?.salaryMax != null ? String(initial.salaryMax) : "",
  );
  const [isSalaryVisible, setIsSalaryVisible] = useState(
    initial?.isSalaryVisible ?? true,
  );
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [status, setStatus] = useState<JobStatus>(
    initial?.status ?? "PENDING_REVIEW",
  );
  const [description, setDescription] = useState(initial?.description ?? "");
  const [requirements, setRequirements] = useState(
    initial?.requirements.join("\n") ?? "",
  );
  const [benefits, setBenefits] = useState(initial?.benefits.join("\n") ?? "");
  const [skills, setSkills] = useState(
    initial?.skills.map((skill) => skill.name).join(", ") ?? "",
  );
  const [deadline, setDeadline] = useState(
    dateInput(initial?.deadline ?? null),
  );
  const [publishedAt, setPublishedAt] = useState(
    dateInput(initial?.publishedAt ?? null),
  );
  const [sourceName, setSourceName] = useState(
    initial?.sources[0]?.sourceName ?? "",
  );
  const [sourceUrl, setSourceUrl] = useState(initial?.sources[0]?.sourceUrl ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!companyId && !companyName.trim()) {
      setError("Pilih perusahaan atau isi nama perusahaan baru.");
      return;
    }
    if (title.trim().length < 3) {
      setError("Judul lowongan minimal 3 karakter.");
      return;
    }
    if (city.trim().length < 2) {
      setError("Kota wajib diisi.");
      return;
    }
    if (description.trim().length < 20) {
      setError("Deskripsi minimal 20 karakter.");
      return;
    }

    setPending(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        requirements: lines(requirements),
        benefits: lines(benefits),
        skills: commaList(skills),
        companyId: companyId || undefined,
        companyName: companyName.trim() || undefined,
        companyWebsite: companyWebsite.trim() || undefined,
        categoryId: categoryId || undefined,
        categoryName: categoryName.trim() || undefined,
        city: city.trim(),
        province: province.trim() || undefined,
        workMode,
        employmentType,
        experienceLevel,
        salaryMin: salaryMin ? Number(salaryMin) : undefined,
        salaryMax: salaryMax ? Number(salaryMax) : undefined,
        isSalaryVisible,
        featured,
        status,
        deadline: deadline ? new Date(`${deadline}T23:59:59`).toISOString() : undefined,
        publishedAt: publishedAt
          ? new Date(`${publishedAt}T08:00:00`).toISOString()
          : undefined,
        sourceName: sourceName.trim() || undefined,
        sourceUrl: sourceUrl.trim() || undefined,
      };

      if (isEdit) {
        await apiFetch(`/admin/jobs/${jobId}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        toast.success("Lowongan diperbarui.");
      } else {
        await apiFetch("/admin/jobs", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success("Lowongan dibuat.");
      }

      router.refresh();
      onSuccess?.();
    } catch (caught) {
      setError(errorMessage(caught));
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-5" noValidate>
      {error ? <Alert variant="error">{error}</Alert> : null}

      <div className={compact ? "space-y-4" : "grid gap-4 sm:grid-cols-2"}>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="job-title">Judul posisi</Label>
          <Input
            id="job-title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Mis. Staf Administrasi"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="job-company">Perusahaan</Label>
          <Select
            id="job-company"
            value={companyId}
            onChange={(event) => setCompanyId(event.target.value)}
          >
            <option value="">— Pilih perusahaan —</option>
            {companies.map((company) => (
              <option key={company.id} value={company.id}>
                {company.name}
              </option>
            ))}
          </Select>
          <p className="text-[11px] text-muted-foreground">
            Atau buat perusahaan baru di kolom berikut.
          </p>
          <Input
            value={companyName}
            onChange={(event) => {
              setCompanyName(event.target.value);
              if (event.target.value) setCompanyId("");
            }}
            placeholder="Nama perusahaan baru"
            aria-label="Nama perusahaan baru"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="job-company-website">Website perusahaan</Label>
          <Input
            id="job-company-website"
            value={companyWebsite}
            onChange={(event) => setCompanyWebsite(event.target.value)}
            placeholder="https://..."
          />
          <Label htmlFor="job-category" className="pt-2">
            Kategori
          </Label>
          <Select
            id="job-category"
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
          >
            <option value="">— Tanpa kategori —</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
          <Input
            value={categoryName}
            onChange={(event) => {
              setCategoryName(event.target.value);
              if (event.target.value) setCategoryId("");
            }}
            placeholder="Atau kategori baru"
            aria-label="Kategori baru"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="job-city">Kota</Label>
            <Input
              id="job-city"
              value={city}
              onChange={(event) => setCity(event.target.value)}
              placeholder="Jakarta"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="job-province">Provinsi</Label>
            <Input
              id="job-province"
              value={province}
              onChange={(event) => setProvince(event.target.value)}
              placeholder="Jawa Timur"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="job-work-mode">Tipe kerja</Label>
            <Select
              id="job-work-mode"
              value={workMode}
              onChange={(event) =>
                setWorkMode(event.target.value as typeof workMode)
              }
            >
              {Object.entries(WORK_MODE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="job-employment">Tipe pekerjaan</Label>
            <Select
              id="job-employment"
              value={employmentType}
              onChange={(event) =>
                setEmploymentType(event.target.value as typeof employmentType)
              }
            >
              {Object.entries(EMPLOYMENT_TYPE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="job-experience">Pengalaman</Label>
            <Select
              id="job-experience"
              value={experienceLevel}
              onChange={(event) =>
                setExperienceLevel(event.target.value as typeof experienceLevel)
              }
            >
              {Object.entries(EXPERIENCE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="job-status">Status</Label>
            <Select
              id="job-status"
              value={status}
              onChange={(event) => setStatus(event.target.value as JobStatus)}
            >
              {JOB_STATUSES.map((value) => (
                <option key={value} value={value}>
                  {JOB_STATUS_LABELS[value]}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="job-salary-min">Gaji minimum</Label>
            <Input
              id="job-salary-min"
              type="number"
              min={0}
              step={500000}
              value={salaryMin}
              onChange={(event) => setSalaryMin(event.target.value)}
              placeholder="3000000"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="job-salary-max">Gaji maksimum</Label>
            <Input
              id="job-salary-max"
              type="number"
              min={0}
              step={500000}
              value={salaryMax}
              onChange={(event) => setSalaryMax(event.target.value)}
              placeholder="4500000"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-1">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="size-4 accent-[var(--primary)]"
              checked={isSalaryVisible}
              onChange={(event) => setIsSalaryVisible(event.target.checked)}
            />
            Tampilkan gaji
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="size-4 accent-[var(--primary)]"
              checked={featured}
              onChange={(event) => setFeatured(event.target.checked)}
            />
            Tandai unggulan
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="job-deadline">Tenggat lamaran</Label>
            <Input
              id="job-deadline"
              type="date"
              value={deadline}
              onChange={(event) => setDeadline(event.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="job-published">Tanggal publikasi</Label>
            <Input
              id="job-published"
              type="date"
              value={publishedAt}
              onChange={(event) => setPublishedAt(event.target.value)}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="job-source-name">Nama sumber</Label>
          <Input
            id="job-source-name"
            value={sourceName}
            onChange={(event) => setSourceName(event.target.value)}
            placeholder="Mis. Instagram perusahaan"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="job-source-url">URL sumber</Label>
          <Input
            id="job-source-url"
            value={sourceUrl}
            onChange={(event) => setSourceUrl(event.target.value)}
            placeholder="https://..."
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="job-description">Deskripsi</Label>
          <Textarea
            id="job-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            className="min-h-40"
            placeholder="Tanggung jawab, jam kerja, dan informasi penting lainnya."
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="job-requirements">Persyaratan (satu per baris)</Label>
          <Textarea
            id="job-requirements"
            value={requirements}
            onChange={(event) => setRequirements(event.target.value)}
            className="min-h-28"
            placeholder={"Pendidikan minimal SMA\nMenguasai Microsoft Excel"}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="job-benefits">Benefit (satu per baris)</Label>
          <Textarea
            id="job-benefits"
            value={benefits}
            onChange={(event) => setBenefits(event.target.value)}
            className="min-h-28"
            placeholder={"BPJS Kesehatan\nBonus bulanan"}
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="job-skills">Skill (pisahkan dengan koma)</Label>
          <Input
            id="job-skills"
            value={skills}
            onChange={(event) => setSkills(event.target.value)}
            placeholder="Excel, administrasi, komunikasi"
          />
        </div>
      </div>

      <div className="flex justify-end gap-2 border-t border-border pt-4">
        <Button type="submit" disabled={pending} className="h-10 px-4">
          {pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
          {pending ? "Menyimpan..." : isEdit ? "Simpan perubahan" : "Buat lowongan"}
        </Button>
      </div>
    </form>
  );
}
