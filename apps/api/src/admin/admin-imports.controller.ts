import {
  Controller,
  Get,
  Param,
  Post,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';
import { CurrentUser } from '../common/auth/current-user.decorator.js';
import { JwtAuthGuard } from '../common/auth/jwt-auth.guard.js';
import { Roles } from '../common/auth/roles.decorator.js';
import { RolesGuard } from '../common/auth/roles.guard.js';
import type { AuthUser } from '../common/auth/auth.types.js';
import { ImportsService, type UploadedCsvFile } from './imports.service.js';

@Controller('admin/imports')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminImportsController {
  constructor(private readonly importsService: ImportsService) {}

  @Get()
  list() {
    return this.importsService.list();
  }

  @Get(':id')
  get(@Param('id') id: string) {
    return this.importsService.get(id);
  }

  @Post()
  @UseInterceptors(
    FileInterceptor('file', { limits: { fileSize: 2 * 1024 * 1024 } }),
  )
  preview(
    @UploadedFile() file: UploadedCsvFile | undefined,
    @CurrentUser() user: AuthUser,
    @Req() request: Request,
  ) {
    return this.importsService.preview(file, user, request.ip);
  }

  @Post(':id/commit')
  commit(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Req() request: Request,
  ) {
    return this.importsService.commit(id, user, request.ip);
  }
}
