import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  EmploymentType,
  ExperienceLevel,
  ImportRowStatus,
  ImportStatus,
  JobStatus,
  WorkMode,
} from '@prisma/client';
import { parse } from 'csv-parse/sync';
import type { ImportBatchRecord } from '@pejuang-loker/shared';
import { AuditService } from '../common/audit/audit.service.js';
import type { AuthUser } from '../common/auth/auth.types.js';
import { PrismaService } from '../common/prisma/prisma.service.js';
import {
  parseOptionalDate,
  parseOptionalInt,
  splitList,
} from '../common/utils/text.js';
import { AdminJobsService } from './admin-jobs.service.js';
import { DuplicatesService } from './duplicates.service.js';

export interface UploadedCsvFile {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

interface ParsedRow {
  title: string;
  company: string;
  companyWebsite?: string;
  city: string;
  province?: string;
  workMode: WorkMode;
  employmentType: EmploymentType;
  experienceLevel: ExperienceLevel;
  category?: string;
  salaryMin?: number;
  salaryMax?: number;
  description: string;
  requirements: string[];
  benefits: string[];
  skills: string[];
  sourceName: string;
  sourceUrl: string;
  deadline?: string;
  publishedAt?: string;
}

const MAX_ROWS = 500;

const EXPECTED_COLUMNS = [
  'title',
  'company',
  'city',
  'description',
  'source_url',
];

@Injectable()
export class ImportsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly adminJobsService: AdminJobsService,
    private readonly duplicatesService: DuplicatesService,
    private readonly auditService: AuditService,
  ) {}

  async preview(
    file: UploadedCsvFile | undefined,
    actor: AuthUser,
    ip?: string | null,
  ): Promise<ImportBatchRecord> {
    if (!file) {
      throw new BadRequestException('File CSV wajib diunggah pada field "file".');
    }
    if (file.size > 2 * 1024 * 1024) {
      throw new BadRequestException('Ukuran file maksimal 2 MB.');
    }

    const rawRows = this.parseCsv(file.buffer);
    if (rawRows.length === 0) {
      throw new BadRequestException('CSV tidak berisi baris data.');
    }
    if (rawRows.length > MAX_ROWS) {
      throw new BadRequestException(`Maksimal ${MAX_ROWS} baris per impor.`);
    }

    const rows = rawRows.map((raw, index) => {
      const result = this.validateRow(raw);
      return {
        rowNumber: index + 2,
        data: result.normalized,
        status: result.parsed ? ImportRowStatus.VALID : ImportRowStatus.INVALID,
        errors: result.errors,
      };
    });

    const validRows = rows.filter((row) => row.status === ImportRowStatus.VALID).length;

    const batch = await this.prisma.importBatch.create({
      data: {
        filename: file.originalname,
        status: ImportStatus.DRAFT,
        createdById: actor.userId,
        totalRows: rows.length,
        validRows,
        failedRows: rows.length - validRows,
        rows: {
          createMany: {
            data: rows.map((row) => ({
              rowNumber: row.rowNumber,
              data: row.data,
              status: row.status,
              errors: row.errors,
            })),
          },
        },
      },
    });

    await this.auditService.log({
      actor,
      action: 'import.preview',
      entityType: 'ImportBatch',
      entityId: batch.id,
      metadata: { filename: file.originalname, totalRows: rows.length, validRows },
      ip,
    });

    return this.get(batch.id);
  }

  async commit(
    id: string,
    actor: AuthUser,
    ip?: string | null,
  ): Promise<ImportBatchRecord> {
    const batch = await this.prisma.importBatch.findUnique({
      where: { id },
      include: { rows: { orderBy: { rowNumber: 'asc' } } },
    });
    if (!batch) {
      throw new NotFoundException('Batch impor tidak ditemukan.');
    }
    if (batch.status !== ImportStatus.DRAFT) {
      throw new BadRequestException('Batch impor ini sudah diproses.');
    }

    await this.prisma.importBatch.update({
      where: { id },
      data: { status: ImportStatus.PROCESSING },
    });

    let imported = 0;
    let failed = 0;

    for (const row of batch.rows) {
      if (row.status !== ImportRowStatus.VALID) {
        failed += 1;
        continue;
      }

      const raw = row.data as Record<string, string>;
      const result = this.validateRow(raw);

      if (!result.parsed) {
        failed += 1;
        await this.prisma.importRow.update({
          where: { id: row.id },
          data: { status: ImportRowStatus.INVALID, errors: result.errors },
        });
        continue;
      }

      try {
        const job = await this.adminJobsService.create(
          {
            title: result.parsed.title,
            companyName: result.parsed.company,
            companyWebsite: result.parsed.companyWebsite,
            city: result.parsed.city,
            province: result.parsed.province,
            workMode: result.parsed.workMode,
            employmentType: result.parsed.employmentType,
            experienceLevel: result.parsed.experienceLevel,
            categoryName: result.parsed.category,
            salaryMin: result.parsed.salaryMin,
            salaryMax: result.parsed.salaryMax,
            description: result.parsed.description,
            requirements: result.parsed.requirements,
            benefits: result.parsed.benefits,
            skills: result.parsed.skills,
            sourceName: result.parsed.sourceName,
            sourceUrl: result.parsed.sourceUrl,
            deadline: result.parsed.deadline,
            publishedAt: result.parsed.publishedAt,
            status: JobStatus.PENDING_REVIEW,
          },
          actor,
          {
            method: 'CSV_IMPORT',
            audit: false,
            scanDuplicates: false,
          },
          ip,
        );

        await this.duplicatesService.scan(job.id);

        await this.prisma.importRow.update({
          where: { id: row.id },
          data: { status: ImportRowStatus.IMPORTED, jobId: job.id, errors: [] },
        });
        imported += 1;
      } catch (error) {
        failed += 1;
        await this.prisma.importRow.update({
          where: { id: row.id },
          data: {
            status: ImportRowStatus.FAILED,
            errors: [error instanceof Error ? error.message : 'Gagal menyimpan baris.'],
          },
        });
      }
    }

    await this.prisma.importBatch.update({
      where: { id },
      data: {
        status: ImportStatus.COMPLETED,
        validRows: imported,
        failedRows: failed,
        importedRows: imported,
        processedAt: new Date(),
        errorSummary: failed > 0 ? `${failed} baris gagal diproses.` : null,
      },
    });

    await this.auditService.log({
      actor,
      action: 'import.commit',
      entityType: 'ImportBatch',
      entityId: id,
      metadata: { imported, failed },
      ip,
    });

    return this.get(id);
  }

  async list(): Promise<ImportBatchRecord[]> {
    const batches = await this.prisma.importBatch.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    return batches.map((batch) => this.mapBatch(batch));
  }

  async get(id: string): Promise<ImportBatchRecord> {
    const batch = await this.prisma.importBatch.findUnique({
      where: { id },
      include: { rows: { orderBy: { rowNumber: 'asc' } } },
    });

    if (!batch) {
      throw new NotFoundException('Batch impor tidak ditemukan.');
    }

    return {
      ...this.mapBatch(batch),
      rows: batch.rows.map((row) => ({
        id: row.id,
        rowNumber: row.rowNumber,
        data: (row.data ?? {}) as Record<string, unknown>,
        status: row.status,
        errors: row.errors,
      })),
    };
  }

  private parseCsv(buffer: Buffer): Record<string, string>[] {
    try {
      const records = parse(buffer, {
        bom: true,
        columns: (header: string[]) =>
          header.map((column) =>
            column.trim().toLowerCase().replace(/[\s-]+/g, '_'),
          ),
        skip_empty_lines: true,
        trim: true,
        relax_column_count: true,
      }) as Record<string, string>[];

      if (records.length > 0) {
        const missing = EXPECTED_COLUMNS.filter(
          (column) => !(column in records[0]),
        );
        if (missing.length > 0) {
          throw new BadRequestException(
            `Kolom wajib tidak ditemukan: ${missing.join(', ')}.`,
          );
        }
      }

      return records;
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      throw new BadRequestException(
        'CSV tidak bisa dibaca. Pastikan format file valid dan gunakan pemisah koma.',
      );
    }
  }

  private validateRow(raw: Record<string, string>): {
    parsed?: ParsedRow;
    errors: string[];
    normalized: Record<string, string>;
  } {
    const normalized: Record<string, string> = {};
    for (const [key, value] of Object.entries(raw)) {
      normalized[key] = typeof value === 'string' ? value.trim() : String(value ?? '');
    }

    const get = (key: string) => normalized[key] ?? '';
    const errors: string[] = [];

    const title = get('title');
    const company = get('company');
    const city = get('city');
    const description = get('description');
    const sourceUrl = get('source_url');

    if (!title) errors.push('Kolom "title" wajib diisi.');
    if (!company) errors.push('Kolom "company" wajib diisi.');
    if (!city) errors.push('Kolom "city" wajib diisi.');
    if (!description || description.length < 20) {
      errors.push('Kolom "description" wajib diisi minimal 20 karakter.');
    }
    if (!sourceUrl) {
      errors.push('Kolom "source_url" wajib diisi agar sumber lowongan tercatat.');
    }
    if (sourceUrl && !this.isUrl(sourceUrl)) {
      errors.push('"source_url" bukan URL yang valid.');
    }

    const companyWebsite = get('company_website');
    if (companyWebsite && !this.isUrl(companyWebsite)) {
      errors.push('"company_website" bukan URL yang valid.');
    }

    const workMode = this.parseEnum(get('work_mode') || 'ONSITE', Object.values(WorkMode));
    if (!workMode) {
      errors.push('"work_mode" harus salah satu: onsite, hybrid, remote.');
    }

    const employmentType = this.parseEnum(
      get('employment_type') || 'FULL_TIME',
      Object.values(EmploymentType),
    );
    if (!employmentType) {
      errors.push(
        '"employment_type" harus salah satu: full_time, part_time, contract, internship, freelance.',
      );
    }

    const experienceLevel = this.parseEnum(
      get('experience_level') || 'ENTRY',
      Object.values(ExperienceLevel),
    );
    if (!experienceLevel) {
      errors.push('"experience_level" harus salah satu: entry, junior, mid, senior, lead.');
    }

    const salaryMinRaw = get('salary_min');
    const salaryMaxRaw = get('salary_max');
    const salaryMin = parseOptionalInt(salaryMinRaw);
    const salaryMax = parseOptionalInt(salaryMaxRaw);
    if (salaryMinRaw && salaryMin === undefined) {
      errors.push('"salary_min" harus angka bulat non-negatif.');
    }
    if (salaryMaxRaw && salaryMax === undefined) {
      errors.push('"salary_max" harus angka bulat non-negatif.');
    }
    if (
      salaryMin !== undefined &&
      salaryMax !== undefined &&
      salaryMin > salaryMax
    ) {
      errors.push('"salary_min" tidak boleh lebih besar dari "salary_max".');
    }

    const deadlineRaw = get('deadline');
    const publishedRaw = get('published_at');
    const deadline = parseOptionalDate(deadlineRaw);
    const publishedAt = parseOptionalDate(publishedRaw);
    if (deadlineRaw && !deadline) errors.push('"deadline" bukan tanggal yang valid.');
    if (publishedRaw && !publishedAt) {
      errors.push('"published_at" bukan tanggal yang valid.');
    }

    if (
      errors.length > 0 ||
      !workMode ||
      !employmentType ||
      !experienceLevel
    ) {
      return { errors, normalized };
    }

    return {
      errors,
      normalized,
      parsed: {
        title,
        company,
        companyWebsite: companyWebsite || undefined,
        city,
        province: get('province') || undefined,
        workMode,
        employmentType,
        experienceLevel,
        category: get('category') || undefined,
        salaryMin,
        salaryMax,
        description,
        requirements: splitList(get('requirements')),
        benefits: splitList(get('benefits')),
        skills: splitList(get('skills')),
        sourceName: get('source_name') || 'Impor CSV',
        sourceUrl,
        deadline: deadline?.toISOString(),
        publishedAt: publishedAt?.toISOString(),
      },
    };
  }

  private parseEnum<T extends string>(
    value: string,
    allowed: readonly T[],
  ): T | undefined {
    const normalized = value.trim().toUpperCase().replace(/[\s-]+/g, '_');
    return allowed.includes(normalized as T) ? (normalized as T) : undefined;
  }

  private isUrl(value: string): boolean {
    try {
      const url = new URL(value);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  }

  private mapBatch(batch: {
    id: string;
    filename: string;
    status: ImportStatus;
    totalRows: number;
    validRows: number;
    failedRows: number;
    importedRows: number;
    createdAt: Date;
    processedAt: Date | null;
    errorSummary: string | null;
  }): ImportBatchRecord {
    return {
      id: batch.id,
      filename: batch.filename,
      status: batch.status,
      totalRows: batch.totalRows,
      validRows: batch.validRows,
      failedRows: batch.failedRows,
      importedRows: batch.importedRows,
      createdAt: batch.createdAt.toISOString(),
      processedAt: batch.processedAt?.toISOString() ?? null,
      errorSummary: batch.errorSummary,
    };
  }
}
