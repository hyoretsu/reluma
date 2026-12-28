# Plan 0010 — Production Domain, Dynamic Journal Infra Sync & Secrets

## Context

The production domain for Aufklärung has not been chosen yet. In addition, the platform hosts multiple journals (`Variant`), each with a `selfHosted` flag:

- **Self-hosted journals (`selfHosted = true`):** managed by the journal's own infrastructure; we do not generate Kubernetes or OpenTofu configs for them.
- **Managed journals (`selfHosted = false`):** we manage their deploys, and they all use **prod-only** overlays (no per-journal staging overlays).

Rather than hand-editing Kubernetes overlays and OpenTofu files for every new journal, a sync script reads managed journals (`selfHosted = false` with `siteUrl`) from the backend/database, updates the declarative Kubernetes prod overlays and OpenTofu domain configs, and commits the resulting changes to Git so Argo CD and OpenTofu CI apply them cleanly (GitOps).

## Architecture

- **Runtime branding & CORS (implemented):**
    - `backend/src/modules/branding/useCases/GetBranding.ts` resolves journal branding by matching the request `Host` header against `Variant.siteUrl` (or `?slug=`).
    - `backend/src/shared/infra/elysia/corsOrigins.ts` dynamically allows CORS origins matching any persisted `Variant.siteUrl` (in addition to `CORS_WHITELIST` and `TAURI_ORIGINS`), cached in memory with invalidation on `ManageVariants` mutations.
- **GitOps infra sync (planned):**
    - Add `selfHosted Boolean @default(false)` to `Variant` in `packages/sql/src/contract.prisma` (and DTOs/admin UI).
    - Add a sync script (`scripts/sync-journal-infra.ts`, exposed as `bun run infra:sync-journals`) that queries managed journals (`selfHosted = false`, non-null `siteUrl`) from the backend/DB and deterministically updates:
        - Kubernetes prod Ingress hosts / overlays (`infra/kubernetes/overlays/prod/`),
        - OpenTofu domain/DNS/webhook variables (`infra/cloud/envs/prod/`),
    - Changes are reviewed and committed to Git (locally or via an automated PR workflow), keeping `tofu plan` and Argo CD 100% declarative.

## Checklist

### Epic 1 — Dynamic CORS from persisted `Variant.siteUrl`

- [x] Allow origins matching any persisted `Variant.siteUrl` in backend CORS middleware (`backend/src/shared/infra/elysia/corsOrigins.ts`) with cache invalidation on variant mutations
- [x] Add integration test (`backend/tests/corsOrigins.integration.test.ts`) covering allow/deny and cache invalidation

### Epic 2 — `selfHosted` flag on `Variant`

- [ ] Add `selfHosted Boolean @default(false)` to `Variant` in `packages/sql/src/contract.prisma` and generate migration (`bun -F sql export` + migration)
- [ ] Expose `selfHosted` in `VariantFields` / `CreateVariantBody` / `UpdateVariantBody` / `VariantReturn` and regenerate frontend SDK
- [ ] Add integration test verifying `selfHosted` defaults to `false` and can be toggled by admins

### Epic 3 — Dynamic Kubernetes & OpenTofu sync script (prod-only, managed journals)

- [ ] Implement `scripts/sync-journal-infra.ts` (exposed as `infra:sync-journals` in root `package.json`) reading managed (`selfHosted = false`) journals with `siteUrl`
- [ ] Generate/update prod Kubernetes Ingress hosts (`infra/kubernetes/overlays/prod/kustomization.yaml`) and `config.js` from managed journal domains
- [ ] Generate/update prod OpenTofu domain config (`infra/cloud/envs/prod/`) for managed journal domains
- [ ] Ensure deterministic output (no diff when domains have not changed) and add a script integration test under `scripts/tests/`
- [ ] Document the sync command in `docs/development/cd.md`

### Epic 4 — Initial production domain & encrypted secrets (pending domain choice)

- [ ] Set the initial production domain for Aufklärung (`Variant.siteUrl` + `.github/vars/prod.env` + `.github/vars/staging.env`)
- [ ] Run `bun run infra:sync-journals` and commit the generated prod overlays
- [ ] Populate `backend/dev.enc.env`, `frontend/dev.enc.env`, `infra/kubernetes/overlays/{staging,prod}/secret.enc.yaml`, and `infra/compose/production.enc.env` via `sops`
