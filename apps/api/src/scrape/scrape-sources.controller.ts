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
import { CreateScrapeSourceDto } from './dto/create-scrape-source.dto.js';
import { UpdateScrapeSourceDto } from './dto/update-scrape-source.dto.js';
import { ScrapeSourcesService } from './scrape-sources.service.js';

@Controller('admin/scrape-sources')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class ScrapeSourcesController {
  constructor(private readonly scrapeSourcesService: ScrapeSourcesService) {}

  @Get()
  list() {
    return this.scrapeSourcesService.list();
  }

  @Post()
  create(
    @Body() dto: CreateScrapeSourceDto,
    @CurrentUser() user: AuthUser,
    @Req() request: Request,
  ) {
    return this.scrapeSourcesService.create(dto, user, request.ip);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateScrapeSourceDto,
    @CurrentUser() user: AuthUser,
    @Req() request: Request,
  ) {
    return this.scrapeSourcesService.update(id, dto, user, request.ip);
  }

  @Delete(':id')
  remove(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Req() request: Request,
  ) {
    return this.scrapeSourcesService.remove(id, user, request.ip);
  }

  @Post(':id/run')
  runNow(
    @Param('id') id: string,
    @CurrentUser() user: AuthUser,
    @Req() request: Request,
  ) {
    return this.scrapeSourcesService.runNow(id, user, request.ip);
  }
}
