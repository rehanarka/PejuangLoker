import type {
  ApplicationStatus,
  DuplicateStatus,
  EmploymentType,
  ExperienceLevel,
  ImportRowStatus,
  ImportStatus,
  JobStatus,
  ScrapeStatus,
  WorkMode,
} from "@pejuang-loker/shared";

export const WORK_MODE_LABELS: Record<WorkMode, string> = {
  ONSITE: "Onsite",
  HYBRID: "Hybrid",
  REMOTE: "Remote",
};

export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
  FULL_TIME: "Full-time",
  PART_TIME: "Part-time",
  CONTRACT: "Kontrak",
  INTERNSHIP: "Magang",
  FREELANCE: "Freelance",
};

export const EXPERIENCE_LABELS: Record<ExperienceLevel, string> = {
  ENTRY: "Pemula",
  JUNIOR: "Junior",
  MID: "Menengah",
  SENIOR: "Senior",
  LEAD: "Lead",
};

export const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  DRAFT: "Draft",
  PENDING_REVIEW: "Menunggu moderasi",
  ACTIVE: "Aktif",
  EXPIRED: "Kedaluwarsa",
  CLOSED: "Ditutup",
  REJECTED: "Ditolak",
  ARCHIVED: "Diarsipkan",
};

export const JOB_STATUS_STYLES: Record<JobStatus, string> = {
  DRAFT:
    "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
  PENDING_REVIEW:
    "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950 dark:text-sky-300",
  ACTIVE:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300",
  EXPIRED:
    "border-gray-200 bg-gray-100 text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300",
  CLOSED:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300",
  REJECTED:
    "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300",
  ARCHIVED:
    "border-gray-200 bg-gray-100 text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400",
};

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  INTERESTED: "Tertarik",
  APPLIED: "Dilamar",
  ASSESSMENT: "Assessment",
  INTERVIEW: "Interview",
  OFFER: "Offer",
  REJECTED: "Ditolak",
  WITHDRAWN: "Dibatalkan",
};

export const APPLICATION_STATUS_STYLES: Record<ApplicationStatus, string> = {
  INTERESTED:
    "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
  APPLIED:
    "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300",
  ASSESSMENT:
    "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-900 dark:bg-violet-950 dark:text-violet-300",
  INTERVIEW:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300",
  OFFER:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300",
  REJECTED:
    "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300",
  WITHDRAWN:
    "border-gray-200 bg-gray-100 text-gray-500 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400",
};

export const IMPORT_STATUS_LABELS: Record<ImportStatus, string> = {
  DRAFT: "Menunggu commit",
  PROCESSING: "Diproses",
  COMPLETED: "Selesai",
  FAILED: "Gagal",
};

export const DUPLICATE_STATUS_LABELS: Record<DuplicateStatus, string> = {
  PENDING: "Menunggu review",
  MERGED: "Digabung",
  IGNORED: "Diabaikan",
};

export const IMPORT_ROW_STATUS_LABELS: Record<ImportRowStatus, string> = {
  VALID: "Valid",
  INVALID: "Tidak valid",
  IMPORTED: "Terimpor",
  DUPLICATE: "Duplikat",
  FAILED: "Gagal",
};

export const IMPORT_ROW_STATUS_STYLES: Record<ImportRowStatus, string> = {
  VALID:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300",
  INVALID:
    "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300",
  IMPORTED:
    "border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950 dark:text-sky-300",
  DUPLICATE:
    "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300",
  FAILED:
    "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300",
};

export const SCRAPE_STATUS_LABELS: Record<ScrapeStatus, string> = {
  ACTIVE: "Aktif",
  PAUSED: "Dijeda",
  ERROR: "Error",
};

export const SCRAPE_STATUS_STYLES: Record<ScrapeStatus, string> = {
  ACTIVE:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300",
  PAUSED:
    "border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300",
  ERROR:
    "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300",
};

export const PASTEL_CLASSES = [
  "bg-pastel-peach",
  "bg-pastel-mint",
  "bg-pastel-lilac",
  "bg-pastel-blue",
  "bg-pastel-pink",
];

export const PASTEL_SOFT_CLASSES = [
  "bg-pastel-peach/50",
  "bg-pastel-mint/50",
  "bg-pastel-lilac/50",
  "bg-pastel-blue/50",
  "bg-pastel-pink/50",
];

export function pastelFor(index: number): string {
  return PASTEL_CLASSES[index % PASTEL_CLASSES.length];
}
