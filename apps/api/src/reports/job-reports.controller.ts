import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { CurrentUser } from '../common/auth/current-user.decorator.js';
import { JwtAuthGuard } from '../common/auth/jwt-auth.guard.js';
import { Roles } from '../common/auth/roles.decorator.js';
import { RolesGuard } from '../common/auth/roles.guard.js';
import type { AuthUser } from '../common/auth/auth.types.js';
import { CreateJobReportDto } from './dto/create-job-report.dto.js';
import {
  JobReportsQueryDto,
  UpdateJobReportDto,
} from './dto/update-job-report.dto.js';
import { JobReportsService } from './job-reports.service.js';

@Controller()
export class JobReportsController {
  constructor(private readonly jobReportsService: JobReportsService) {}

  @Post('jobs/:jobId/reports')
  @UseGuards(JwtAuthGuard)
  create(
    @Param('jobId') jobId: string,
    @Body() dto: CreateJobReportDto,
    @CurrentUser() user: AuthUser,
    @Req() request: Request,
  ) {
    return this.jobReportsService.create(jobId, dto, user, request.ip);
  }

  @Get('admin/job-reports')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  list(@Query() query: JobReportsQueryDto) {
    return this.jobReportsService.list(query);
  }

  @Patch('admin/job-reports/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateJobReportDto,
    @CurrentUser() user: AuthUser,
    @Req() request: Request,
  ) {
    return this.jobReportsService.update(id, dto, user, request.ip);
  }
}
