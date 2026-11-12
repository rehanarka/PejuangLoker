import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { CurrentUser } from '../common/auth/current-user.decorator.js';
import { JwtAuthGuard } from '../common/auth/jwt-auth.guard.js';
import { Roles } from '../common/auth/roles.decorator.js';
import { RolesGuard } from '../common/auth/roles.guard.js';
import type { AuthUser } from '../common/auth/auth.types.js';
import { AdminJobsService } from './admin-jobs.service.js';
import { CreateCompanyDto } from './dto/create-company.dto.js';

@Controller('admin/companies')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminCompaniesController {
  constructor(private readonly adminJobsService: AdminJobsService) {}

  @Get()
  list() {
    return this.adminJobsService.listCompanies();
  }

  @Post()
  create(
    @Body() dto: CreateCompanyDto,
    @CurrentUser() user: AuthUser,
    @Req() request: Request,
  ) {
    return this.adminJobsService.createCompany(dto, user, request.ip);
  }
}
