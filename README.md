# Pejuang Loker

Portal lowongan kerja: cari lowongan, lamar, dan pantau progres lamaran.

## Stack

| Layer | Teknologi |
| --- | --- |
| Frontend | Next.js 16 (App Router, RSC/SSR), TypeScript, Tailwind CSS v4, shadcn/ui, TanStack Query |
| Backend | NestJS 12, TypeScript (ESM), REST API |
| Database | PostgreSQL 17 + Prisma ORM |
| Queue | Redis 7 + BullMQ |
| Infra | Docker Compose, GitHub Actions, Nginx + Ubuntu VPS |

## Struktur

```
PejuangLoker/
├─ apps/
│  ├─ web/            # Next.js frontend (port 3000)
│  └─ api/            # NestJS backend (port 3001, prefix /api)
├─ packages/
│  └─ shared/         # tipe & kontrak yang dipakai web + api
├─ docker-compose.yml # Postgres + Redis lokal
└─ turbo.json
```

## Menjalankan

```bash
pnpm install
cp .env.example .env

pnpm infra:up     # Postgres + Redis via Docker
pnpm dev          # web :3000, api :3001, shared (watch)
```

Perintah lain:

```bash
pnpm build        # build semua package
pnpm typecheck
pnpm lint
pnpm test
```

- Web: http://localhost:3000
- API: http://localhost:3001/api
