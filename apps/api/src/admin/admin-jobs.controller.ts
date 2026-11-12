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
import { AdminJobsService } from './admin-jobs.service.js';
import { AdminJobsQueryDto } from './dto/admin-jobs-query.dto.js';
import { CreateJobDto } from './dto/create-job.dto.js';
import { UpdateJobDto } from './dto/update-job.dto.js';
import { UpdateJobStatusDto } from './dto/update-job-status.dto.js';

@Controller('admin/jobs')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminJobsController {
  constructor(private readonly adminJobsService: AdminJobsService) {}

  @Get()
  list(@Query() query: AdminJobsQueryDto) {
    return this.adminJobsService.list(query);
  }

  @Get(':id')
  detail(@Param('id') id: string) {
    return this.adminJobsService.detail(id);
  }

  @Post()
  create(
    @Body() dto: CreateJobDto,
    @CurrentUser() user: AuthUser,
    @Req() request: Request,
  ) {
    return this.adminJobsService.create(dto, user, {}, request.ip);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateJobDto,
    @CurrentUser() user: AuthUser,
    @Req() request: Request,
  ) {
    return this.adminJobsService.update(id, dto, user, request.ip);
  }

  @Post(':id/status')
  setStatus(
    @Param('id') id: string,
    @Body() dto: UpdateJobStatusDto,
    @CurrentUser() user: AuthUser,
    @Req() request: Request,
  ) {
    return this.adminJobsService.setStatus(id, dto.status, user, request.ip);
  }

  @Post(':id/check')
  check(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Req() request: Request,
  ) {
    return this.adminJobsService.markChecked(id, user, request.ip);
  }
}
