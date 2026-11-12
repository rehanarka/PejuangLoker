import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../common/auth/current-user.decorator.js';
import { OptionalAuthGuard } from '../common/auth/optional-auth.guard.js';
import type { AuthUser } from '../common/auth/auth.types.js';
import { JobsService } from './jobs.service.js';
import { SearchJobsDto } from './dto/search-jobs.dto.js';

@Controller('jobs')
@UseGuards(OptionalAuthGuard)
export class JobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Get()
  search(@Query() query: SearchJobsDto, @CurrentUser() user?: AuthUser) {
    return this.jobsService.search(query, user?.userId);
  }

  @Get(':slug')
  detail(@Param('slug') slug: string, @CurrentUser() user?: AuthUser) {
    return this.jobsService.findBySlug(slug, user?.userId);
  }
}
