# Aufklärung — Revista de Filosofia

Editorial portal and management platform for **Aufklärung — Revista de Filosofia** (UFPB, João Pessoa/PB, Brazil), built as a full-stack TypeScript monorepo with a Bun/Elysia API, a React SPA (also packaged as a Tauri desktop and mobile app), and multi-journal runtime branding support.

## Overview

- **Public journal portal:** home, current issue, issue archives, news/announcements, about, editorial team, index card, contact, submissions guidelines, and privacy policy.
- **Editorial & admin area:** role-gated administration for managing journal branding variants and editorial operations.
- **Multi-journal branding:** journals can be served by custom domain (`host`) or portal slug (`?slug=`), resolving name, logo, light/dark color tokens, and theme preferences at runtime from the backend.
- **Cross-platform delivery:** web SPA, Tauri desktop/mobile shell (`com.hyoretsu.aufklarung`), Kubernetes (Argo CD + Traefik + SOPS), and hardened local development containers (`bun run dev:up`).

## Quick start

Requirements: [Bun](https://bun.sh) 1.4.4+ and local PostgreSQL, Redis, and RabbitMQ (or Podman via `bun run dev:up`).

```sh
git clone https://github.com/hyoretsu/aufklarung.git
cd aufklarung
bun install

cat > backend/.env <<'EOF'
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/aufklarung
REDIS_URL=redis://127.0.0.1:6379
RABBITMQ_URL=amqp://guest:guest@127.0.0.1:5672
APP_URL=http://localhost:5173
BETTER_AUTH_URL=http://localhost:3333
CORS_WHITELIST=http://localhost:5173
EOF
cat > frontend/.env <<'EOF'
VITE_API_URL=http://localhost:3333
VITE_APP_URL=http://localhost:5173
EOF
echo 'DATABASE_URL=postgresql://postgres:postgres@localhost:5432/aufklarung' > packages/sql/.env

bun -F sql export
bun -F sql migrate:deploy
bun run dev
```

The API runs on `http://localhost:3333` and the frontend on `http://localhost:5173`.

To run integration and end-to-end tests against disposable local services:

```sh
docker pull postgres:16
docker pull redis:7-alpine
docker pull rabbitmq:4-alpine
bun run test
```

## Repository map

| Path                              | Contents                                                                                                                  |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| [`backend/`](backend)             | Elysia API, background worker, and webhook Lambda                                                                         |
| [`frontend/`](frontend)           | React SPA (TanStack Router, Tailwind CSS, i18next) and Tauri native shell                                                 |
| [`packages/`](packages)           | Shared SQL contract/migrations (`sql`), domain rules (`domain`), and OpenTelemetry SDK                                    |
| [`branding/`](branding)           | Default Aufklärung brand palette (`aufklarung.palette.json`) and Tauri default icons/config                               |
| [`infra/`](infra)                 | OpenTofu cloud/Grafana stacks, Kubernetes overlays, and production Compose                                                |
| [`observability/`](observability) | Local OpenTelemetry Collector, Grafana dashboards, and Prometheus alerts                                                  |
| [`scripts/`](scripts)             | Dev stack, secrets (`sops`), worktree setup, variant preparation, and test runner                                         |
| [`docs/`](docs)                   | [Business rules](docs/business-rules.md), [engineering rules](docs/engineering-rules.md), and [guides](docs/development/) |
