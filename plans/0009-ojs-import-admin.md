# 0009 — OJS Import Functionality (Admin)

## Context & Goals

**Aufklärung — Revista de Filosofia** currently runs on Open Journal Systems (OJS 2.x) at `periodicos.ufpb.br/ojs2/index.php/arf`. To migrate historical volumes, issues, articles, authors, and galley PDFs into the new platform—and to allow ongoing or incremental back-catalog imports—administrators need a first-class **OJS Import** tool in `/admin/import`.

### Supported Import Sources

1. **OJS Native XML Upload (OJS 2.x & 3.x)**
    - Primary migration path: accepts OJS Native XML export files containing issues, cover images, sections, articles, authors (name, affiliation, email, ORCID), multilingual titles/abstracts/keywords, publication dates, page ranges, DOIs, and galley PDFs (either base64-embedded `<embed>` or remote `<href>` URLs).
    - Handles both OJS 2.x (`<issue>`, `<section>`, `<article>`, `<galley><file><embed>`) and OJS 3.x (`<issue>`, `<sections>`, `<articles>`, `<publication>`, `<submission_file>`, `<article_galley>`) XML schemas through a normalized internal representation.
2. **OAI-PMH Harvesting (URL-based)**
    - Secondary/optional path: accepts an OAI-PMH base URL (e.g. `https://periodicos.ufpb.br/ojs2/index.php/arf/oai`) with configurable `metadataPrefix` (`oai_dc`, `oai_marc`, or `jats`), optional `set` (journal/section), and `from`/`until` date filters.
    - Iterates `ListRecords` with `resumptionToken` pagination, rate-limited and bounded with timeouts and SSRF protection (reject private/loopback IP ranges and non-HTTP(S) schemes).

### Core Invariants

- **Admin-only:** All endpoints verify an active Better Auth session and `User.role === "admin"` directly against PostgreSQL (matching `VariantController`).
- **Idempotent:** Re-importing the same XML or re-harvesting an OAI-PMH endpoint updates existing records rather than duplicating them, keyed by `externalOjsId` (composite of source type + OJS native/OAI identifier) and/or normalized `doi`.
- **Dry-run preview before commit:** Administrators can validate and preview an import (counts of issues, sections, articles, authors, and PDFs to create, update, or skip, plus per-record warnings/errors) before enqueueing the actual write job.
- **Asynchronous execution:** Large archives and PDF extractions/downloads run in the background worker via the transactional outbox (`OutboxEvent`) + RabbitMQ (`RabbitMqBroker`) with `ProcessedMessage` deduplication.
- **Observable & auditable:** Every import run is persisted as an `OjsImportJob` with per-record `OjsImportItem` logs (status, action taken, error code/message) and polled from the Admin UI.
- **Enum contract:** All job statuses, item statuses, item actions, source types, and error codes are backend enums translated in all frontend locale files via `t(..., { defaultValue })`.

---

## Dependencies

- **Required: `0006-issues-articles-module`**
    - Provides the `Issue`, `Section`, `Article`, `Author` (or `ArticleAuthor`), and `ArticleGalley` (or PDF asset) models and repositories in `packages/sql` and `backend/src/modules/issues/`.
    - This plan adds `externalOjsId` (and optional `ojsSourceUrl` / `lastImportedAt`) columns to `Issue` and `Article` (or coordinates with `0006` if implemented together) so upserts are deterministic and indexed.
- **Optional: `0007-news-module`**
    - If OJS announcements/news are included in a future phase, `OjsImportItem.entityType` can be extended with `"announcement"`; not required for v1.
- **Object / File Storage**
    - Extracted or fetched galley PDFs and issue cover images are stored through the project's storage adapter (S3/R2 in production, local disk/MinIO in dev) rather than keeping base64 blobs in PostgreSQL.

---

## Database Schema & Migration (`packages/sql`)

Add models to `packages/sql/src/contract.prisma` (Prisma 8 / Prisma Next), then run `bun run export` (`prisma contract emit && bun scripts/generate-typebox.ts`) and `prisma migration plan` in `packages/sql`.

### 1. Idempotency Columns on Editorial Models (from `0006`)

- `Issue`:
    - `externalOjsId String?` with unique index `@@index([externalOjsId], unique: true, map: "Issue_externalOjsId_key")`
- `Article`:
    - `externalOjsId String?` with unique index `@@index([externalOjsId], unique: true, map: "Article_externalOjsId_key")`
    - Ensure `doi String?` has a unique index (or partial unique index on non-null DOI) for fallback matching when `externalOjsId` differs between OJS 2.x and OAI-PMH.

### 2. New Models in `packages/sql/src/contract.prisma`

```prisma
model OjsImportJob {
    @@check(expression: sql`(source = ANY (ARRAY['native_xml'::text, 'oai_pmh'::text]))`, map: "OjsImportJob_source_check")
    @@check(expression: sql`(mode = ANY (ARRAY['dry_run'::text, 'commit'::text]))`, map: "OjsImportJob_mode_check")
    @@check(expression: sql`(status = ANY (ARRAY['pending'::text, 'running'::text, 'completed'::text, 'completed_with_errors'::text, 'failed'::text, 'cancelled'::text]))`, map: "OjsImportJob_status_check")

    id              String   @id @onCreate(uuid(4))
    createdByUserId String
    source          String   // "native_xml" | "oai_pmh"
    mode            String   // "dry_run" | "commit"
    status          String   @default("pending")
    sourceFileName  String?  // Original XML filename when source = native_xml
    sourceStorageKey String? // Temporary object storage key for uploaded XML payload
    oaiBaseUrl      String?  // Base URL when source = oai_pmh
    oaiOptions      Jsonb?   // { metadataPrefix, set, from, until }
    summary         Jsonb?   // { issues: { create, update, skip, fail }, articles: {...}, authors: {...}, files: {...} }
    totalItems      Int      @default(0)
    processedItems  Int      @default(0)
    failedItems     Int      @default(0)
    errorMessage    String?
    startedAt       TimestampJsDate(3)?
    finishedAt      TimestampJsDate(3)?
    createdAt       TimestampJsDate(3) @default(now())
    updatedAt       TimestampJsDate(3) @onCreate(now()) @onUpdate(now())

    items           OjsImportItem[]

    @@index([createdAt, id], map: "OjsImportJob_createdAt_id_idx")
    @@index([status], map: "OjsImportJob_status_idx")
}

model OjsImportItem {
    @@check(expression: sql`("entityType" = ANY (ARRAY['issue'::text, 'section'::text, 'article'::text, 'galley'::text]))`, map: "OjsImportItem_entityType_check")
    @@check(expression: sql`(action = ANY (ARRAY['create'::text, 'update'::text, 'skip'::text]))`, map: "OjsImportItem_action_check")
    @@check(expression: sql`(status = ANY (ARRAY['planned'::text, 'succeeded'::text, 'failed'::text, 'skipped'::text]))`, map: "OjsImportItem_status_check")

    id            String   @id @onCreate(uuid(4))
    jobId         String
    entityType    String   // "issue" | "section" | "article" | "galley"
    externalOjsId String?
    title         String?  // Human-readable label for admin error report
    action        String   // "create" | "update" | "skip"
    status        String   // "planned" | "succeeded" | "failed" | "skipped"
    targetId      String?  // Created/updated Issue or Article ID
    errorCode     String?  // Translatable enum code (e.g. "MISSING_TITLE", "INVALID_PDF", "DOWNLOAD_FAILED")
    errorDetail   String?  // Sanitized diagnostic detail (never raw stack traces or internal URLs)
    createdAt     TimestampJsDate(3) @default(now())

    job           OjsImportJob @relation(fields: [jobId], references: [id], onDelete: Cascade, onUpdate: Cascade, index: false)

    @@index([jobId, status], map: "OjsImportItem_jobId_status_idx")
    @@index([jobId, createdAt], map: "OjsImportItem_jobId_createdAt_idx")
}
```

---

## Backend Module Architecture (`backend/src/modules/ojs-import/`)

Follow the established module layout (`dtos/`, `errors.ts`, `infra/`, `parsers/`, `repositories/`, `useCases/`).

### Directory Layout

```text
backend/src/modules/ojs-import/
  dtos/
    index.ts                     # TypeBox DTOs (no t.Intersect; compose via .properties spread)
  errors.ts                      # Domain error codes (translatable enums)
  parsers/
    types.ts                     # Normalized OjsNormalizedIssue, OjsNormalizedArticle, OjsNormalizedAuthor, OjsNormalizedGalley
    detectOjsVersion.ts          # Distinguishes OJS 2.x vs OJS 3.x Native XML
    parseOjsNativeXml.ts         # Streaming/fast XML parser (e.g. fast-xml-parser) -> normalized records
    oaiPmhClient.ts              # OAI-PMH ListRecords harvester with SSRF check, timeout, resumptionToken pagination
    parseOaiRecord.ts            # Maps oai_dc / jats / oai_marc records -> normalized records
  repositories/
    OjsImportRepository.ts       # CRUD for OjsImportJob & OjsImportItem, batch item inserts, progress updates
  useCases/
    CreateOjsImportJob.ts        # Validates input, stores XML payload, creates job + writes OutboxEvent in one transaction
    ProcessOjsImportJob.ts       # Worker consumer: parses source, runs dry-run diff or idempotent upserts, uploads PDFs, updates progress
    GetOjsImportJob.ts           # Returns job status, summary, and paginated/filtered OjsImportItem logs
    ListOjsImportJobs.ts         # Paginated history of past import jobs
    CommitDryRunJob.ts           # Promotes a completed dry-run job into a commit job (reusing stored XML/OAI config)
    CancelOjsImportJob.ts        # Marks pending/running job as cancelled (worker checks cancellation between records)
  infra/
    elysia/
      OjsImportController.ts     # Admin-guarded Elysia routes under /admin/ojs-import
```

### Queue & Worker Wiring

1. **`backend/src/shared/infra/broker/queues.ts`**:
    - Add `"ojs-import": "ojs-import.requested"` to `brokerQueues`.
2. **`backend/src/worker-app.ts`**:
    - Instantiate `ProcessOjsImportJob` with `createPrismaUnitOfWork(db)` and the storage adapter.
    - Register `await broker.consume("ojs-import", brokerQueues["ojs-import"], event => ojsImportProcessor.execute(event));`.
    - Use `ProcessedMessage` (`consumer: "ojs-import"`, `eventId: event.id`) to guarantee at-most-once job start while allowing safe worker restarts.
3. **Cache Invalidation**:
    - On commit completion, invalidate public issue/article caches so newly imported issues appear immediately.

### PDF & Asset Handling

- **Base64-embedded galleys (`<embed encoding="base64">`)**: Decode in chunks/buffers, validate PDF magic bytes (`%PDF-`) and max file size limit, compute SHA-256 content hash for deduplication, and upload to object storage under `articles/<articleId>/galleys/<hash>.pdf`.
- **Remote `<href>` galleys & cover images**: Validate URL against SSRF rules (HTTP/HTTPS only, block loopback/link-local/RFC1918), stream with timeout and size cap, verify content type, and persist to object storage.
- **Cleanup**: Delete temporary uploaded XML payloads from `sourceStorageKey` after a configurable retention window (or immediately after commit) so large XML exports do not accumulate.

### Admin Endpoints (`OjsImportController`, prefix `/admin/ojs-import`)

All routes use `.resolve(...)` checking Better Auth session (`401`) and `User.role === "admin"` (`403`), and specify `response:` with `XxxReturn` TypeBox DTOs (never `result:`).

| Method | Path                                | Purpose                                                                                                                                                                                      |
| ------ | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST` | `/admin/ojs-import/native-xml`      | Multipart upload of OJS 2.x/3.x XML file + `mode` (`"dry_run"` \| `"commit"`). Stores XML, creates `OjsImportJob`, enqueues `ojs-import.requested` via outbox. Returns `OjsImportJobReturn`. |
| `POST` | `/admin/ojs-import/oai-pmh`         | JSON body `{ baseUrl, metadataPrefix, set?, from?, until?, mode }`. Validates URL (SSRF-safe), creates `OjsImportJob`, enqueues via outbox. Returns `OjsImportJobReturn`.                    |
| `POST` | `/admin/ojs-import/jobs/:id/commit` | Enqueues a `"commit"` job from a completed `"dry_run"` job (reusing its stored XML or OAI-PMH options). Returns `OjsImportJobReturn`.                                                        |
| `POST` | `/admin/ojs-import/jobs/:id/cancel` | Requests cancellation of a `pending` or `running` job. Returns `OjsImportJobReturn`.                                                                                                         |
| `GET`  | `/admin/ojs-import/jobs`            | Lists recent import jobs (paginated). Returns `ListOjsImportJobsReturn`.                                                                                                                     |
| `GET`  | `/admin/ojs-import/jobs/:id`        | Returns single job details + summary counts. Returns `OjsImportJobReturn`.                                                                                                                   |
| `GET`  | `/admin/ojs-import/jobs/:id/items`  | Paginated `OjsImportItem` log with optional `status` (`failed`, `succeeded`, `planned`, `skipped`) and `entityType` filters. Returns `ListOjsImportItemsReturn`.                             |

After adding/changing endpoints, regenerate the OpenAPI spec and frontend Kubb SDK following the `backend-endpoint-sdk` skill.

---

## Frontend Admin UI (`frontend/src/routes/admin/import/`)

### Navigation & Routing

- Update `frontend/src/components/AdminNav.tsx` to include `"import"` in `items` (adjusting grid columns responsively, e.g. `grid-cols-3 md:grid-cols-6`).
- Add route `frontend/src/routes/admin/import/index.tsx` following the `tanstack-route-files` skill, guarded by the admin session check (401 → login, 403 → forbidden, 429 → rate-limit feedback).

### Page Structure & Components

Create page-local components under `frontend/src/routes/admin/import/components/` with an `index.ts` barrel:

1. **`ImportSourceTabs.tsx`**
    - Switch between **OJS Native XML** (file dropzone / file picker accepting `.xml`, max size indicator) and **OAI-PMH URL** (`baseUrl`, `CustomSelect` for `metadataPrefix`, optional `set` and date filters using `useDebouncedInput`).
    - Primary action defaults to **Run Dry-Run Preview**; secondary option allows direct commit if desired.
2. **`ImportDryRunSummary.tsx`**
    - Displays structured counts from `job.summary` (Issues, Sections, Articles, Authors, Galleys broken down by Create / Update / Skip / Fail) using `AlignedGrid` / `AlignedGridItem` / `AlignedSlot`.
    - Provides a **Commit Import** button (calling `POST /admin/ojs-import/jobs/:id/commit`) when the dry-run succeeds, and a `ConfirmActionButton` for cancelling a running job.
3. **`ImportJobProgress.tsx`**
    - Polls `GET /admin/ojs-import/jobs/:id` while `status` is `pending` or `running` (stops polling on terminal states).
    - Shows translated status badge, progress bar (`processedItems / totalItems`), elapsed time, and toast notification via `showToast` on completion or failure.
4. **`ImportItemsTable.tsx`**
    - Filterable table (`CustomSelect` for status and entity type) inside a `ScrollArea` showing each `OjsImportItem`: entity type, title/identifier, planned/executed action, translated status, and translated `errorCode` + `errorDetail`.
5. **`ImportHistoryList.tsx`**
    - Lists previous `OjsImportJob` runs with shaped skeletons while loading, allowing the admin to inspect any past job's summary and error report.

### i18n

- Add all UI labels, nav item (`aufklarung.admin.nav.import`), and enum translations (`aufklarung.admin.import.status.*`, `source.*`, `mode.*`, `entityType.*`, `action.*`, `itemStatus.*`, `errorCode.*`) in alphabetical order to **all** locale files in `frontend/src/i18n/locales/` (currently `en-US.json`, plus any locale added before implementation).

---

## Testing Strategy (Integration / E2E Only)

Per repository guidelines, add integration tests only (no unit tests) in `backend/tests/ojs-import.integration.test.ts`, executed via `scripts/test-runner.ts` against disposable local Postgres, Redis, and RabbitMQ:

1. **Fixtures (`backend/tests/fixtures/ojs/`)**:
    - `ojs2-sample.xml`: Minimal valid OJS 2.x export with 1 issue, 2 sections, 2 articles, multiple authors (with ORCID/affiliation), and 1 base64-embedded valid PDF galley.
    - `ojs3-sample.xml`: Minimal valid OJS 3.x export with `<publication>` and `<submission_file>`.
    - `ojs-invalid.xml`: Export with one valid article and one malformed article (missing title, corrupted base64 PDF) to verify partial failure (`completed_with_errors`).
2. **Test Scenarios**:
    - **Auth guard**: Unauthenticated request returns `401`; non-admin user returns `403`; admin user succeeds.
    - **Dry-run preview**: Uploading `ojs2-sample.xml` with `mode: "dry_run"` processes via worker, records `planned` items and accurate `summary` counts, and writes **zero** `Issue`/`Article` rows to Postgres.
    - **Commit & idempotency**: Promoting the dry-run to `commit` creates the issue, articles, authors, and stored PDF; re-importing the same XML updates existing records in place without creating duplicates.
    - **OJS 3.x compatibility**: Uploading `ojs3-sample.xml` parses and commits cleanly.
    - **Partial error handling**: Uploading `ojs-invalid.xml` imports the valid article, marks the job `completed_with_errors`, and records a `failed` `OjsImportItem` with the expected `errorCode`.
    - **OAI-PMH harvesting**: Spins up a local stub HTTP server returning `ListRecords` with a `resumptionToken` across 2 pages; verifies full harvest and SSRF rejection for disallowed targets.

---

## Implementation Checklist (Grouped by Epic)

### Epic 1 — Schema, Migrations & Queue Plumbing

- [ ] Add `externalOjsId` (unique) to `Issue` and `Article` (coordinating with `0006-issues-articles-module`) and add `OjsImportJob` and `OjsImportItem` models to `packages/sql/src/contract.prisma`.
- [ ] Run `bun run export` and `prisma migration plan` in `packages/sql`; verify migration applies cleanly in disposable test DB.
- [ ] Register `"ojs-import": "ojs-import.requested"` in `backend/src/shared/infra/broker/queues.ts`.

### Epic 2 — OJS Native XML & OAI-PMH Parsers

- [ ] Define normalized parser types (`OjsNormalizedIssue`, `OjsNormalizedArticle`, `OjsNormalizedAuthor`, `OjsNormalizedGalley`) in `backend/src/modules/ojs-import/parsers/types.ts`.
- [ ] Implement OJS 2.x and OJS 3.x Native XML version detection and parser (`detectOjsVersion.ts`, `parseOjsNativeXml.ts`).
- [ ] Implement SSRF-safe OAI-PMH `ListRecords` client with `resumptionToken` pagination and `oai_dc` / `jats` mapper (`oaiPmhClient.ts`, `parseOaiRecord.ts`).

### Epic 3 — Backend Module, Worker & Admin API

- [ ] Create TypeBox DTOs (`dtos/index.ts`), domain error enums (`errors.ts`), and `OjsImportRepository.ts`.
- [ ] Implement `CreateOjsImportJob`, `CommitDryRunJob`, `CancelOjsImportJob`, `GetOjsImportJob`, and `ListOjsImportJobs` use cases.
- [ ] Implement `ProcessOjsImportJob` worker consumer with `ProcessedMessage` deduplication, dry-run diffing, idempotent upserts, PDF validation/storage, progress updates, and cancellation checks; wire into `backend/src/worker-app.ts`.
- [ ] Implement admin-guarded `OjsImportController` under `/admin/ojs-import` and register it in `backend/src/main.ts`.
- [ ] Regenerate OpenAPI contract and frontend Kubb SDK (`backend-endpoint-sdk` skill).

### Epic 4 — Admin UI & i18n

- [ ] Add `"import"` to `frontend/src/components/AdminNav.tsx` and create `frontend/src/routes/admin/import/index.tsx` (`tanstack-route-files` skill).
- [ ] Build `ImportSourceTabs`, `ImportDryRunSummary`, `ImportJobProgress`, `ImportItemsTable`, and `ImportHistoryList` components under `frontend/src/routes/admin/import/components/`.
- [ ] Add all UI strings and enum translation keys in alphabetical order to all locale files in `frontend/src/i18n/locales/`.
- [ ] Visually validate desktop and mobile layouts (`ui-screenshot-validation` skill).

### Epic 5 — Integration Tests & Final Verification

- [ ] Add OJS 2.x, OJS 3.x, and invalid XML fixtures under `backend/tests/fixtures/ojs/`.
- [ ] Write and run `backend/tests/ojs-import.integration.test.ts` covering auth guards, dry-run, idempotent commit, OJS 3.x, partial errors, and OAI-PMH harvesting.
- [ ] Move this plan to `plans/done/0009-ojs-import-admin.md` once all code is implemented and committed.
