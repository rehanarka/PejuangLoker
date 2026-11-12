import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { User } from '@prisma/client';
import type { MeResponse, UserProfile } from '@pejuang-loker/shared';
import { compare, hash } from 'bcryptjs';
import { PrismaService } from '../common/prisma/prisma.service.js';
import type { AuthUser, JwtPayload } from '../common/auth/auth.types.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<{ user: User; response: MeResponse }> {
    const email = dto.email.toLowerCase().trim();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('Email sudah terdaftar. Coba masuk.');
    }

    const passwordHash = await hash(dto.password, 12);
    const user = await this.prisma.user.create({
      data: {
        email,
        name: dto.name.trim(),
        passwordHash,
        profile: { create: {} },
        notificationPreference: { create: {} },
      },
    });

    return { user, response: await this.buildMe(user.id) };
  }

  async login(dto: LoginDto): Promise<{ user: User; response: MeResponse }> {
    const email = dto.email.toLowerCase().trim();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('Email atau password salah.');
    }

    const valid = await compare(dto.password, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Email atau password salah.');
    }

    return { user, response: await this.buildMe(user.id) };
  }

  async buildMe(userId: string): Promise<MeResponse> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true },
    });

    if (!user) {
      throw new UnauthorizedException('Akun tidak ditemukan.');
    }

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        createdAt: user.createdAt.toISOString(),
      },
      profile: user.profile
        ? {
            headline: user.profile.headline,
            phone: user.profile.phone,
            location: user.profile.location,
            bio: user.profile.bio,
            skills: user.profile.skills,
            preferredLocations: user.profile.preferredLocations,
            preferredCategories: user.profile.preferredCategories,
            resumeUrl: user.profile.resumeUrl,
          }
        : null,
    };
  }

  async signToken(user: User): Promise<string> {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };
    return this.jwtService.signAsync(payload);
  }

  toAuthUser(user: User): AuthUser {
    return { userId: user.id, email: user.email, role: user.role };
  }
}

export type ProfilePayload = UserProfile;
