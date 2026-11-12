# syntax=docker/dockerfile:1

FROM node:24-alpine AS base
RUN corepack enable
WORKDIR /app

COPY pnpm-lock.yaml pnpm-workspace.yaml package.json ./
COPY apps/api/package.json apps/api/
COPY apps/web/package.json apps/web/
COPY apps/worker/package.json apps/worker/
COPY packages/shared/package.json packages/shared/
RUN pnpm install --frozen-lockfile

COPY . .
# NEXT_PUBLIC_* di-inline saat build. Kosongkan agar browser memanggil
# /api/v1 pada origin yang sama (diproxikan Nginx).
ARG NEXT_PUBLIC_API_URL=""
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

RUN pnpm --filter @pejuang-loker/shared build \
  && pnpm --filter @pejuang-loker/web build

ENV NODE_ENV=production
EXPOSE 3000
CMD ["pnpm", "--filter", "@pejuang-loker/web", "start"]
