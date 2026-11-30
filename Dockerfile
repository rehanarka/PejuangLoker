# SnapDeploy/CodeBuild builds from the repo root, so it needs a Dockerfile here.
# Keep this in sync with infra/docker/api.Dockerfile (the compose/Docker copy).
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
RUN pnpm --filter @pejuang-loker/shared build \
  && pnpm --filter @pejuang-loker/api prisma:generate \
  && pnpm --filter @pejuang-loker/api build

ENV NODE_ENV=production
# Migrations run at start: the image build has no DB credentials.
CMD ["sh", "-c", "pnpm --filter @pejuang-loker/api prisma:deploy && node apps/api/dist/main.js"]
