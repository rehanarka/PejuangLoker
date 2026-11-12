import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Body,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../common/auth/current-user.decorator.js';
import { JwtAuthGuard } from '../common/auth/jwt-auth.guard.js';
import type { AuthUser } from '../common/auth/auth.types.js';
import { SaveJobDto } from './dto/save-job.dto.js';
import { SavedJobsService } from './saved-jobs.service.js';

@Controller('me/saved-jobs')
@UseGuards(JwtAuthGuard)
export class SavedJobsController {
  constructor(private readonly savedJobsService: SavedJobsService) {}

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.savedJobsService.list(user.userId);
  }

  @Post()
  save(@CurrentUser() user: AuthUser, @Body() dto: SaveJobDto) {
    return this.savedJobsService.save(user.userId, dto.jobId);
  }

  @Delete(':jobId')
  remove(@CurrentUser() user: AuthUser, @Param('jobId') jobId: string) {
    return this.savedJobsService.remove(user.userId, jobId);
  }
}
