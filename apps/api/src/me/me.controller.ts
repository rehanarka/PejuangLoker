import { Controller, Get, Patch, Body, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../common/auth/current-user.decorator.js';
import { JwtAuthGuard } from '../common/auth/jwt-auth.guard.js';
import type { AuthUser } from '../common/auth/auth.types.js';
import { PrismaService } from '../common/prisma/prisma.service.js';
import { AuthService } from '../auth/auth.service.js';
import { UpdateProfileDto } from './dto/update-profile.dto.js';

@Controller('me')
@UseGuards(JwtAuthGuard)
export class MeController {
  constructor(
    private readonly authService: AuthService,
    private readonly prisma: PrismaService,
  ) {}

  @Get()
  me(@CurrentUser() user: AuthUser) {
    return this.authService.buildMe(user.userId);
  }

  @Patch('profile')
  async updateProfile(
    @CurrentUser() user: AuthUser,
    @Body() dto: UpdateProfileDto,
  ) {
    const { name, ...profile } = dto;

    if (name) {
      await this.prisma.user.update({
        where: { id: user.userId },
        data: { name },
      });
    }

    await this.prisma.userProfile.upsert({
      where: { userId: user.userId },
      create: {
        userId: user.userId,
        ...profile,
      },
      update: profile,
    });

    return this.authService.buildMe(user.userId);
  }
}
