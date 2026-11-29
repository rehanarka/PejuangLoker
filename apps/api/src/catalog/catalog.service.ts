import { Injectable } from '@nestjs/common';
import { JobStatus } from '@prisma/client';
import type { CategoryOption, LocationOption } from '@pejuang-loker/shared';
import { PrismaService } from '../common/prisma/prisma.service.js';

@Injectable()
export class CatalogService {
  constructor(private readonly prisma: PrismaService) {}

  async categories(): Promise<CategoryOption[]> {
    const [categories, counts] = await Promise.all([
      this.prisma.jobCategory.findMany({ orderBy: { name: 'asc' } }),
      this.prisma.job.groupBy({
        by: ['categoryId'],
        where: {
          status: JobStatus.ACTIVE,
          duplicateOfJobId: null,
          categoryId: { not: null },
        },
        _count: { _all: true },
      }),
    ]);

    const countMap = new Map(
      counts.map((item) => [item.categoryId, item._count._all]),
    );

    return categories
      .map((category) => ({
        id: category.id,
        name: category.name,
        slug: category.slug,
        jobCount: countMap.get(category.id) ?? 0,
      }))
      .sort((a, b) => b.jobCount - a.jobCount || a.name.localeCompare(b.name));
  }

  async locations(): Promise<LocationOption[]> {
    const groups = await this.prisma.job.groupBy({
      by: ['locationCity', 'locationProvince'],
      where: { status: JobStatus.ACTIVE, duplicateOfJobId: null },
      _count: { _all: true },
      orderBy: { _count: { locationCity: 'desc' } },
    });

    return groups
      .filter((item) => Boolean(item.locationCity))
      .map((item) => ({
        city: item.locationCity,
        province: item.locationProvince ?? '',
        jobCount: item._count._all,
      }))
      .sort((a, b) => b.jobCount - a.jobCount || a.city.localeCompare(b.city));
  }
}
