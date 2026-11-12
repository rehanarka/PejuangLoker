import {
  Body,
  Controller,
  Get,
  Param,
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
import { DuplicatesQueryDto } from './dto/admin-query.dto.js';
import { ResolveDuplicateDto } from './dto/resolve-duplicate.dto.js';
import { DuplicatesService } from './duplicates.service.js';

@Controller('admin/duplicates')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminDuplicatesController {
  constructor(private readonly duplicatesService: DuplicatesService) {}

  @Get()
  list(@Query() query: DuplicatesQueryDto) {
    return this.duplicatesService.list(query);
  }

  @Post(':id/resolve')
  resolve(
    @Param('id') id: string,
    @Body() dto: ResolveDuplicateDto,
    @CurrentUser() user: AuthUser,
    @Req() request: Request,
  ) {
    return this.duplicatesService.resolve(id, dto, user, request.ip);
  }
}
