import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../common/auth/current-user.decorator.js';
import { JwtAuthGuard } from '../common/auth/jwt-auth.guard.js';
import type { AuthUser } from '../common/auth/auth.types.js';
import { ApplicationsService } from './applications.service.js';
import {
  AddApplicationEventDto,
  CreateApplicationDto,
  UpdateApplicationDto,
} from './dto/application.dto.js';

@Controller('me/applications')
@UseGuards(JwtAuthGuard)
export class ApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.applicationsService.list(user.userId);
  }

  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateApplicationDto) {
    return this.applicationsService.create(user.userId, dto);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateApplicationDto,
  ) {
    return this.applicationsService.update(user.userId, id, dto);
  }

  @Post(':id/events')
  addEvent(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: AddApplicationEventDto,
  ) {
    return this.applicationsService.addEvent(user.userId, id, dto);
  }
}
