# Plan 0010 — Production Domain, Deploy Overlays & Secrets

## Context

The production domain for Aufklärung has not been chosen yet. Until it is decided, Kubernetes overlays, runtime frontend configs, CI environment variables, and SOPS-encrypted secrets still contain placeholder `example.com` values or empty secrets.

## Architecture decision: domain in backend vs. deploy config

- **Per-journal / company custom domains live in the backend (`Variant.siteUrl`)**: already implemented (`backend/src/modules/branding/useCases/GetBranding.ts` resolves branding by matching the request host against `Variant.siteUrl` or `?slug=`). Optionally extend dynamic CORS origin validation to also allow persisted `Variant.siteUrl` origins so adding a new journal domain does not require a redeploy.
- **Infrastructure / routing domains must live in deploy config**:
    - Kubernetes Ingress (`infra/kubernetes/overlays/{prod,staging}/kustomization.yaml`) and Cloudflare Tunnel / DNS route traffic _before_ requests reach the backend.
    - Frontend runtime config (`infra/kubernetes/overlays/{prod,staging}/config.js`) tells the browser which API URL to call.
    - OpenTofu webhook edge (`infra/cloud/envs/{prod,staging}/main.tf` via `base_domain`) provisions `webhook.<base_domain>` in Cloudflare.
    - Backend environment (`APP_URL`, `BETTER_AUTH_URL`, `CORS_WHITELIST`) sets canonical auth/email callback URLs.

## Checklist (pending production domain)

### Epic 1 — Domain & Kubernetes overlays

- [ ] Replace `example.com` / `api.example.com` in `infra/kubernetes/overlays/prod/kustomization.yaml` and `infra/kubernetes/overlays/prod/config.js`
- [ ] Replace `staging.example.com` / `staging-api.example.com` in `infra/kubernetes/overlays/staging/kustomization.yaml` and `infra/kubernetes/overlays/staging/config.js`
- [ ] Set `VITE_API_URL`, `VITE_APP_URL`, and `BASE_DOMAIN` in `.github/vars/prod.env` and `.github/vars/staging.env`
- [ ] Configure `Variant.siteUrl` for the `aufklarung` variant in the database

### Epic 2 — Encrypted secrets (SOPS)

- [ ] Populate `backend/dev.enc.env` and `frontend/dev.enc.env` via `sops` (auth secret, SMTP, storage, etc.)
- [ ] Populate `infra/kubernetes/overlays/staging/secret.enc.yaml` and `infra/kubernetes/overlays/prod/secret.enc.yaml` via `sops`
- [ ] Populate `infra/compose/production.enc.env` via `sops` if using production Compose

### Epic 3 — Optional: dynamic CORS from persisted `Variant.siteUrl`

- [ ] Allow origins matching any persisted `Variant.siteUrl` in backend CORS middleware (cached with `"variants"` generation invalidation) so new journal custom domains work without redeploying
- [ ] Add integration test covering CORS allow/deny for custom `Variant.siteUrl` origins
