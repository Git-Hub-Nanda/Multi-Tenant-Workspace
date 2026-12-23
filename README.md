# TaskFlow — Multi-Tenant Task Manager (Monorepo)

Full-stack portfolio project built with **pnpm workspaces** and **Turborepo**.

## Structure

```text
FullStack/
├── apps/
│   ├── web/      # Stage 1: Next.js App Router frontend (@taskflow/web)
│   └── api/      # Stage 2: NestJS + PostgreSQL + Redis + BullMQ (upcoming)
├── packages/
│   ├── ui/       # Accessible design system & semantic tokens (@taskflow/ui)
│   └── shared/   # Shared Zod schemas, types & metadata (@taskflow/shared)
└── .github/
    └── workflows/ci.yml  # Typecheck, lint, coverage, build & Playwright E2E
```

## Stage 1 Features (Frontend)

- **Next.js App Router (SSR)** with `next/font`, dynamic imports (`TaskFormDialog`, `DesignSystemShowcase`), AVIF/WebP image formats, and `@next/bundle-analyzer`.
- **Custom Design System (`@taskflow/ui`)** using semantic RGB CSS tokens with flash-free light/dark mode, Radix UI primitives, and CVA variants.
- **Multi-Tenant Mock API** shared between Next.js Route Handlers (for live SSR & Vercel preview deploys) and MSW (for deterministic unit/integration tests). Ready to swap to the Stage 2 NestJS API via `NEXT_PUBLIC_API_URL`.
- **Testing & Quality**: Vitest + React Testing Library + `@vitest/coverage-v8` thresholds, Playwright E2E + `@axe-core/playwright` WCAG 2.1 AA scans, ESLint 9 flat config, Prettier, Husky + `lint-staged`.
- **CI & Preview Deploys**: GitHub Actions pipeline (`.github/workflows/ci.yml`), `lighthouserc.json` budgets, and Vercel monorepo config (`apps/web/vercel.json`).

## Common Commands

```bash
pnpm dev            # Start development servers
pnpm typecheck      # Type-check all workspaces
pnpm lint           # Run ESLint across all workspaces
pnpm test:coverage  # Run unit & integration tests with coverage thresholds
pnpm build          # Production build via Turborepo
pnpm test:e2e       # Run Playwright E2E & accessibility suite
pnpm format         # Format all files with Prettier
```

## Stage 2 Roadmap (Backend)

- NestJS REST API with Swagger/OpenAPI
- PostgreSQL + Row-Level Security tenant isolation
- Redis caching + BullMQ async job queues (invites, due-date reminders)
- OAuth login + JWT/rotating refresh token cookies + RBAC
- Dockerized, deployed to GCP (Cloud Run + Cloud SQL) or AWS (ECS + RDS)
