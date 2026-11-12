import type { Role } from '@prisma/client';

export const AUTH_COOKIE_NAME = 'pejuang_token';

export interface JwtPayload {
  sub: string;
  email: string;
  role: Role;
}

export interface AuthUser {
  userId: string;
  email: string;
  role: Role;
}
