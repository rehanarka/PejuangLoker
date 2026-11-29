export interface PaginationMeta {
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface ApiError {
  statusCode: number;
  message: string | string[];
  error?: string;
  requestId?: string;
}

export type Role = "JOB_SEEKER" | "ADMIN";

export type WorkMode = "ONSITE" | "HYBRID" | "REMOTE";

export type EmploymentType =
  "FULL_TIME" | "PART_TIME" | "CONTRACT" | "INTERNSHIP" | "FREELANCE";

export type ExperienceLevel = "ENTRY" | "JUNIOR" | "MID" | "SENIOR" | "LEAD";

export type JobStatus =
  | "DRAFT"
  | "PENDING_REVIEW"
  | "ACTIVE"
  | "EXPIRED"
  | "CLOSED"
  | "REJECTED"
  | "ARCHIVED";

export type ApplicationStatus =
  | "INTERESTED"
  | "APPLIED"
  | "ASSESSMENT"
  | "INTERVIEW"
  | "OFFER"
  | "REJECTED"
  | "WITHDRAWN";

export type ImportStatus = "DRAFT" | "PROCESSING" | "COMPLETED" | "FAILED";

export type ImportRowStatus =
  "VALID" | "INVALID" | "IMPORTED" | "DUPLICATE" | "FAILED";

export type DuplicateStatus = "PENDING" | "MERGED" | "IGNORED";

export type SourceMethod =
  "MANUAL" | "EMPLOYER_SUBMISSION" | "CSV_IMPORT" | "API_FEED" | "URL_SCRAPE";

export type ScrapeStatus = "ACTIVE" | "PAUSED" | "ERROR";

export type ScrapeMode = "SINGLE_URL" | "LISTING";

export const WORK_MODES: WorkMode[] = ["ONSITE", "HYBRID", "REMOTE"];

export const EMPLOYMENT_TYPES: EmploymentType[] = [
  "FULL_TIME",
  "PART_TIME",
  "CONTRACT",
  "INTERNSHIP",
  "FREELANCE",
];

export const EXPERIENCE_LEVELS: ExperienceLevel[] = [
  "ENTRY",
  "JUNIOR",
  "MID",
  "SENIOR",
  "LEAD",
];

export const JOB_STATUSES: JobStatus[] = [
  "DRAFT",
  "PENDING_REVIEW",
  "ACTIVE",
  "EXPIRED",
  "CLOSED",
  "REJECTED",
  "ARCHIVED",
];

export const APPLICATION_STATUSES: ApplicationStatus[] = [
  "INTERESTED",
  "APPLIED",
  "ASSESSMENT",
  "INTERVIEW",
  "OFFER",
  "REJECTED",
  "WITHDRAWN",
];

export interface CompanySummary {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  industry: string | null;
  isVerified: boolean;
}

export interface CategorySummary {
  id: string;
  name: string;
  slug: string;
}

export interface SkillSummary {
  id: string;
  name: string;
  slug: string;
}

export interface JobSourceRecord {
  id: string;
  sourceName: string;
  sourceUrl: string;
  externalId: string | null;
  method: SourceMethod;
  discoveredAt: string;
  lastCheckedAt: string | null;
}

export interface JobSummary {
  id: string;
  slug: string;
  title: string;
  status: JobStatus;
  company: CompanySummary;
  category: CategorySummary | null;
  locationCity: string;
  locationProvince: string | null;
  workMode: WorkMode;
  employmentType: EmploymentType;
  experienceLevel: ExperienceLevel;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string;
  isSalaryVisible: boolean;
  publishedAt: string | null;
  deadline: string | null;
  lastCheckedAt: string | null;
  featured: boolean;
  savedByMe?: boolean;
}

export interface CompanyLocationRecord {
  id: string;
  city: string;
  province: string;
  address: string | null;
  isPrimary: boolean;
}

export interface CompanyDetail extends CompanySummary {
  description: string | null;
  website: string | null;
  size: string | null;
  locations: CompanyLocationRecord[];
  jobCount: number;
  jobs: JobSummary[];
}

export interface JobDetail extends JobSummary {
  description: string;
  descriptionIsSummary: boolean;
  requirements: string[];
  benefits: string[];
  appliedByMe: boolean;
  sources: JobSourceRecord[];
  skills: SkillSummary[];
  company: CompanySummary & {
    description: string | null;
    website: string | null;
    size: string | null;
    locations: CompanyLocationRecord[];
  };
  similarJobs: JobSummary[];
}

export interface LocationOption {
  city: string;
  province: string;
  jobCount: number;
}

export interface CategoryOption extends CategorySummary {
  jobCount: number;
}

export interface CompanyDirectoryItem extends CompanySummary {
  locationCity: string | null;
  jobCount: number;
}

export interface AdminCompanyOption {
  id: string;
  name: string;
  slug: string;
  website: string | null;
  locations: { city: string; province: string; isPrimary: boolean }[];
  jobCount: number;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  createdAt: string;
}

export interface UserProfile {
  headline: string | null;
  phone: string | null;
  location: string | null;
  bio: string | null;
  skills: string[];
  preferredLocations: string[];
  preferredCategories: string[];
  resumeUrl: string | null;
}

export interface MeResponse {
  user: User;
  profile: UserProfile | null;
}

export interface SavedJobRecord {
  id: string;
  createdAt: string;
  job: JobSummary;
}

export interface ApplicationEventRecord {
  id: string;
  status: ApplicationStatus;
  note: string | null;
  createdAt: string;
}

export interface ApplicationRecord {
  id: string;
  status: ApplicationStatus;
  appliedAt: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  job: JobSummary;
  events: ApplicationEventRecord[];
}

export interface AdminStats {
  totalJobs: number;
  activeJobs: number;
  pendingReview: number;
  expiredJobs: number;
  draftJobs: number;
  companies: number;
  pendingDuplicates: number;
  users: number;
  savedJobs: number;
  applications: number;
  importBatches: number;
}

export interface ImportRowPreview {
  id: string;
  rowNumber: number;
  data: Record<string, unknown>;
  status: ImportRowStatus;
  errors: string[];
}

export interface ImportBatchRecord {
  id: string;
  filename: string;
  status: ImportStatus;
  totalRows: number;
  validRows: number;
  failedRows: number;
  importedRows: number;
  createdAt: string;
  processedAt: string | null;
  errorSummary: string | null;
  rows?: ImportRowPreview[];
}

export interface DuplicateCandidateRecord {
  id: string;
  score: number;
  status: DuplicateStatus;
  createdAt: string;
  primaryJob: JobSummary;
  secondaryJob: JobSummary;
}

export interface AuditLogRecord {
  id: string;
  actorId: string | null;
  actorEmail: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: Record<string, unknown> | null;
  ip: string | null;
  createdAt: string;
}

export interface ScrapeSourceRecord {
  id: string;
  url: string;
  label: string | null;
  mode: ScrapeMode;
  status: ScrapeStatus;
  frequencyHours: number;
  lastRunAt: string | null;
  nextRunAt: string;
  lastError: string | null;
  lastJobId: string | null;
  lastFound: number;
  lastImported: number;
  lastSkipped: number;
  successCount: number;
  failureCount: number;
  consecutiveFailures: number;
  createdByEmail: string | null;
  createdAt: string;
  updatedAt: string;
}

export type JobReportStatus = "PENDING" | "REVIEWED" | "DISMISSED";

export const JOB_REPORT_REASONS = [
  "Informasi tidak akurat",
  "Lowongan sudah ditutup",
  "Penipuan atau spam",
  "Sumber tidak valid",
  "Lainnya",
] as const;

export interface JobReportRecord {
  id: string;
  jobId: string;
  reason: string;
  note: string | null;
  status: JobReportStatus;
  reporterEmail: string | null;
  reviewedByEmail: string | null;
  reviewedAt: string | null;
  createdAt: string;
  job: {
    id: string;
    slug: string;
    title: string;
    company: { name: string };
  };
}

export interface ScrapeSearchRecord {
  id: string;
  keyword: string;
  location: string;
  pages: number;
  status: ScrapeStatus;
  frequencyHours: number;
  lastRunAt: string | null;
  nextRunAt: string;
  lastError: string | null;
  lastFound: number;
  lastImported: number;
  lastSkipped: number;
  successCount: number;
  failureCount: number;
  consecutiveFailures: number;
  createdByEmail: string | null;
  createdAt: string;
  updatedAt: string;
}
