import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { CurrentUser } from '../common/auth/current-user.decorator.js';
import { JwtAuthGuard } from '../common/auth/jwt-auth.guard.js';
import { Roles } from '../common/auth/roles.decorator.js';
import { RolesGuard } from '../common/auth/roles.guard.js';
import type { AuthUser } from '../common/auth/auth.types.js';
import { CreateScrapeSearchDto } from './dto/create-scrape-search.dto.js';
import { UpdateScrapeSearchDto } from './dto/update-scrape-search.dto.js';
import { ScrapeSearchesService } from './scrape-searches.service.js';

@Controller('admin/scrape-searches')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class ScrapeSearchesController {
  constructor(private readonly scrapeSearchesService: ScrapeSearchesService) {}

  @Get()
  list() {
    return this.scrapeSearchesService.list();
  }

  @Post()
  create(
    @Body() dto: CreateScrapeSearchDto,
    @CurrentUser() user: AuthUser,
    @Req() request: Request,
  ) {
    return this.scrapeSearchesService.create(dto, user, request.ip);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateScrapeSearchDto,
    @CurrentUser() user: AuthUser,
    @Req() request: Request,
  ) {
    return this.scrapeSearchesService.update(id, dto, user, request.ip);
  }

  @Delete(':id')
  remove(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Req() request: Request,
  ) {
    return this.scrapeSearchesService.remove(id, user, request.ip);
  }

  @Post(':id/run')
  runNow(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Req() request: Request,
  ) {
    return this.scrapeSearchesService.runNow(id, user, request.ip);
  }
}
