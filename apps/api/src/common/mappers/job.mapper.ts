import type { Prisma } from '@prisma/client';
import type {
  CompanySummary,
  JobDetail,
  JobSummary,
  JobSourceRecord,
} from '@pejuang-loker/shared';

export type JobWithCompany = Prisma.JobGetPayload<{
  include: { company: true; category: true };
}>;

export type JobDetailPayload = Prisma.JobGetPayload<{
  include: {
    company: { include: { locations: true } };
    category: true;
    skills: true;
    sources: true;
  };
}>;

export function toCompanySummary(company: {
  id: string;
  name: string;
  slug: string;
  logoUrl: string | null;
  industry: string | null;
  isVerified: boolean;
}): CompanySummary {
  return {
    id: company.id,
    name: company.name,
    slug: company.slug,
    logoUrl: company.logoUrl,
    industry: company.industry,
    isVerified: company.isVerified,
  };
}

export function toJobSummary(
  job: JobWithCompany,
  savedJobIds?: Set<string>,
): JobSummary {
  return {
    id: job.id,
    slug: job.slug,
    title: job.title,
    status: job.status,
    company: toCompanySummary(job.company),
    category: job.category
      ? {
          id: job.category.id,
          name: job.category.name,
          slug: job.category.slug,
        }
      : null,
    locationCity: job.locationCity,
    locationProvince: job.locationProvince,
    workMode: job.workMode,
    employmentType: job.employmentType,
    experienceLevel: job.experienceLevel,
    salaryMin: job.salaryMin,
    salaryMax: job.salaryMax,
    salaryCurrency: job.salaryCurrency,
    isSalaryVisible: job.isSalaryVisible,
    publishedAt: job.publishedAt?.toISOString() ?? null,
    deadline: job.deadline?.toISOString() ?? null,
    lastCheckedAt: job.lastCheckedAt?.toISOString() ?? null,
    featured: job.featured,
    savedByMe: savedJobIds ? savedJobIds.has(job.id) : undefined,
  };
}

export function toJobDetail(
  job: JobDetailPayload,
  similarJobs: JobWithCompany[],
  savedByMe: boolean,
  appliedByMe = false,
  savedJobIds?: Set<string>,
): JobDetail {
  const summary = toJobSummary(
    job as unknown as JobWithCompany,
    savedByMe ? new Set([job.id]) : undefined,
  );
  return {
    ...summary,
    description: job.description,
    descriptionIsSummary: job.descriptionIsSummary,
    requirements: job.requirements,
    benefits: job.benefits,
    appliedByMe,
    skills: job.skills.map((skill) => ({
      id: skill.id,
      name: skill.name,
      slug: skill.slug,
    })),
    sources: job.sources.map(toJobSource),
    company: {
      ...toCompanySummary(job.company),
      description: job.company.description,
      website: job.company.website,
      size: job.company.size,
      locations: job.company.locations.map((location) => ({
        id: location.id,
        city: location.city,
        province: location.province,
        address: location.address,
        isPrimary: location.isPrimary,
      })),
    },
    similarJobs: similarJobs.map((item) => toJobSummary(item, savedJobIds)),
  };
}

export function toJobSource(source: {
  id: string;
  sourceName: string;
  sourceUrl: string;
  externalId: string | null;
  method: string;
  discoveredAt: Date;
  lastCheckedAt: Date | null;
}): JobSourceRecord {
  return {
    id: source.id,
    sourceName: source.sourceName,
    sourceUrl: source.sourceUrl,
    externalId: source.externalId,
    method: source.method as JobSourceRecord['method'],
    discoveredAt: source.discoveredAt.toISOString(),
    lastCheckedAt: source.lastCheckedAt?.toISOString() ?? null,
  };
}
