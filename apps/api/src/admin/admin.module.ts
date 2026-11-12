import { Module } from '@nestjs/common';
import { AdminAuditController } from './admin-audit.controller.js';
import { AdminAuditService } from './admin-audit.service.js';
import { AdminCompaniesController } from './admin-companies.controller.js';
import { AdminDuplicatesController } from './admin-duplicates.controller.js';
import { AdminImportsController } from './admin-imports.controller.js';
import { AdminJobsController } from './admin-jobs.controller.js';
import { AdminJobsService } from './admin-jobs.service.js';
import { AdminStatsController } from './admin-stats.controller.js';
import { AdminStatsService } from './admin-stats.service.js';
import { DuplicatesService } from './duplicates.service.js';
import { ImportsService } from './imports.service.js';

@Module({
  controllers: [
    AdminJobsController,
    AdminCompaniesController,
    AdminImportsController,
    AdminDuplicatesController,
    AdminAuditController,
    AdminStatsController,
  ],
  providers: [
    AdminJobsService,
    ImportsService,
    DuplicatesService,
    AdminStatsService,
    AdminAuditService,
  ],
})
export class AdminModule {}
