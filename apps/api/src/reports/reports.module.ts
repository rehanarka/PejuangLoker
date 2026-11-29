import { Module } from '@nestjs/common';
import { JobReportsController } from './job-reports.controller.js';
import { JobReportsService } from './job-reports.service.js';

@Module({
  controllers: [JobReportsController],
  providers: [JobReportsService],
})
export class ReportsModule {}
