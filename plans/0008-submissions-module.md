# 0008 — Submissions & Editorial Review Module

## Context & Goals

Aufklärung (_Revista de Filosofia_, UFPB) currently links authors from `/submissions` to external OJS URLs and renders hardcoded placeholder rows on `/admin/submissions`. This plan replaces those placeholders with a first-party **Submissions & Editorial Review** module built on the repository's existing Prisma 8 (`packages/sql`), Bun/Elysia/TypeBox (`backend`), transactional outbox + RabbitMQ worker (`OutboxEvent` / `ProcessedMessage`), React Email, Kubb SDK, and TanStack Router (`frontend`) architecture.

### Domain Requirements (from `docs/business-rules.md` and `/submissions`)

- **Sections:** `editorial`, `artigos`, `entrevistas`, `traducoes`, `resenhas`.
    - `editorial` is restricted to `admin` / editorial roles; ordinary authors cannot submit to it.
    - `traducoes` requires the original publication and (when applicable) a PDF copyright authorization from the original author/publisher.
- **Double-blind peer review:**
    - Authors must upload an **anonymous manuscript** (`.doc`, `.docx`, `.odt`, `.rtf` — never `.pdf` for the primary manuscript) and a separate **supplementary author credentials file** (institutional affiliation, academic title, Lattes CV link, ORCID link, short bio, coauthor details).
    - Reviewers only see the anonymous manuscript and anonymized metadata; author identity and credentials files are restricted to the submitting author and `admin`/editors.
- **Submission status workflow:**
    - `queued` → `in_review` → (`revisions_required` → `in_review` | `approved` → `published` | `rejected`).
    - Rejected submissions are terminal and cannot be resubmitted.
    - Only `admin`/editorial roles can transition review states, assign reviewers, and record editorial decisions.
- **Email confirmation & notifications:**
    - Completing a submission automatically sends an official confirmation email (serving as protocol/CV proof) via the transactional outbox and background worker.
    - Status transitions (revisions requested, approved, rejected, published) and reviewer assignments also dispatch emails via the outbox.
- **Local boundary:** All migrations, tests, and validation run locally against disposable/local PostgreSQL, Redis, and RabbitMQ. Never apply migrations to remote/shared databases.

---

## 1. Roles, Signatures, Journal Stamp & Official Documents Architecture

### Role Hierarchy (`User.role`)

All editorial and submission permissions are governed by a unified role model stored on `User.role` (with DB check constraint `User_role_check`):

| Role              | Scope & Permissions                                                                                                                                                                                                                                           |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `user` / `author` | Default authenticated role. Can create submissions (excluding `editorial`), upload manuscripts/credentials/revisions, view own submissions, and download own official documents (Acceptance Letter, APC Invoice, Receipt, Publication Certificate).           |
| `reviewer`        | Can view assigned submissions in double-blind anonymized mode (no author identity, coauthors, or `credentials` files), download anonymized manuscripts, and submit peer-review recommendations.                                                               |
| `editor`          | Editorial team / Managing Editor. Can view all submissions (queue/approved/archive), download all files including credentials, assign reviewers, record editorial decisions, choose whether APC applies on acceptance, and issue/re-issue official documents. |
| `admin`           | Full editorial + platform administration (variants, branding, journal stamp, APC defaults, user roles, news, issues, submissions).                                                                                                                            |
| `editor_in_chief` | Editor-in-Chief. Full editorial + administrative authority; designated primary signatory on Letters of Acceptance (`ACC`) and co-signatory on APC Invoices (`APC`), approves APC waivers.                                                                     |

### User Signatures & Journal Identification (Stamp)

- **Users** optionally hold a personal signature image (`User.signatureUrl`), uploaded via `PATCH /users/me/signature` (PNG/JPEG/WebP). When generating official PDFs, the Editor-in-Chief's and Managing Editor's signatures are embedded automatically.
- **Journals (`Variant`)** hold an identification stamp image (`Variant.stampUrl`, defaulting to `branding/defaults/stamp.png` for Aufklärung), document code prefix (`documentCodePrefix`, default `ARF`), ISSNs (`issnOnline`, `issnPrint`), `doiPrefix`, `location`, `contactEmail`, and general APC defaults:
    - `apcDefaultEnabled` (boolean, default `false`): general default for whether an APC invoice is generated upon acceptance.
    - `apcDefaultAmountCents`, `apcCurrency` (default `USD`), `apcDueDays` (default `30`), `apcPaymentConfig` (JSONB with Wise, SWIFT/IBAN, PayPal, beneficiary note, terms).
    - When accepting a manuscript (`PATCH /submissions/admin/:id/decision` with `status: "approved"`), the editor can explicitly override `chargeApc` (`true`/`false`), amount, waiver, currency, and due days, or inherit the journal's default.

### Official Document ID & Versioning Rules (`OfficialDocument`)

- **Pattern:** `{PREFIX}-{TYPE}-{YEAR}-{SUBMISSION_NUMBER}` (e.g. `ARF-ACC-2026-74876`, `ARF-APC-2026-74876`), no spaces, no accents, no author names in filenames/URLs/logs.
- **Type codes:** `ACC` (Acceptance Letter), `APC` (APC Invoice), `REC` (Payment Receipt), `PUB` (Publication Certificate).
- **Issue year:** fixed to the year the document is issued and never changed afterwards.
- **Corrections / Revisions:** re-issuing a sent document increments `revisionNumber` and appends `-R2`, `-R3`, ... both inside the PDF and in the document ID/filename (`ARF-ACC-2026-74876-R2`). Two different versions never share an ID.
- **Second invoices:** billing twice for the same submission in the same year increments `sequenceNumber` and appends `-02`, `-03`, ... (`ARF-APC-2026-74876-02`).
- **Migration numbering:** `Submission.submissionNumber` is a unique positive integer. Imported UFPB submissions preserve their original IDs (e.g. `74876`); newly created submissions auto-allocate starting at `100000` to avoid collisions.
- **Automated PDF generation & email attachment:** built with `pdfkit` (`OfficialDocumentPdfGenerator.ts`). Accepting a submission automatically creates `ACC` (and `APC` when charged) and attaches the rendered `{documentCode}.pdf` file(s) to the acceptance email sent by the idempotent `submission-emails` worker.

---

## 2. Database Schema & Migrations (`packages/sql`)

Add the following models to `packages/sql/src/contract.prisma` (inside `namespace public`), generate a versioned SQL migration under `packages/sql/migrations/app/`, and re-export TypeBox contracts (`bun --filter sql export`).

### Models

1. **`Submission`**
    - `id String @id @onCreate(uuid(4))`
    - `protocolCode String` (unique human-readable protocol, e.g. `ARF-2026-0001`, for official confirmation emails)
    - `authorId String` → FK to `User.id` (`onDelete: Restrict`)
    - `section String` — `@@check` in `('editorial', 'artigos', 'entrevistas', 'traducoes', 'resenhas')`
    - `status String @default("queued")` — `@@check` in `('queued', 'in_review', 'revisions_required', 'approved', 'rejected', 'published')`
    - `title String`
    - `titleEn String?`
    - `abstract String`
    - `abstractEn String?`
    - `keywords Jsonb` (string array, 3–5 keywords)
    - `keywordsEn Jsonb?` (string array)
    - `commentsToEditor String?`
    - `conditionsAccepted Boolean @default(false)`
    - `copyrightAccepted Boolean @default(false)`
    - `blindReviewConfirmed Boolean @default(false)`
    - `authorAffiliation String`
    - `authorTitle String` (titulação)
    - `authorAddress String?`
    - `authorBio String`
    - `authorLattesUrl String?`
    - `authorOrcidUrl String`
    - `decisionNotes String?`
    - `decidedById String?` → FK to `User.id` (`onDelete: SetNull`)
    - `decidedAt TimestampJsDate(3)?`
    - `publishedIssueId String?` (nullable link for future Issues module integration)
    - `createdAt TimestampJsDate(3) @default(now())`
    - `updatedAt TimestampJsDate(3) @onCreate(now()) @onUpdate(now())`
    - Indexes: `[authorId, createdAt]`, `[status, createdAt]`, unique `[protocolCode]`.

2. **`SubmissionCoauthor`**
    - `id String @id @onCreate(uuid(4))`
    - `submissionId String` → FK to `Submission.id` (`onDelete: Cascade`)
    - `name String`
    - `email String`
    - `affiliation String`
    - `title String?`
    - `orcidUrl String?`
    - `lattesUrl String?`
    - `bio String?`
    - `order Int @default(0)`
    - Index: `[submissionId, order]`.

3. **`SubmissionFile`**
    - `id String @id @onCreate(uuid(4))`
    - `submissionId String` → FK to `Submission.id` (`onDelete: Cascade`)
    - `uploadedById String` → FK to `User.id` (`onDelete: Restrict`)
    - `role String` — `@@check` in `('manuscript', 'credentials', 'revision', 'translation_original', 'translation_authorization', 'supplementary')`
    - `originalName String`
    - `mimeType String`
    - `sizeBytes Int`
    - `storageKey String` (unique object/file key)
    - `version Int @default(1)`
    - `createdAt TimestampJsDate(3) @default(now())`
    - Indexes: `[submissionId, role, version]`, unique `[storageKey]`.

4. **`ReviewAssignment`**
    - `id String @id @onCreate(uuid(4))`
    - `submissionId String` → FK to `Submission.id` (`onDelete: Cascade`)
    - `reviewerId String` → FK to `User.id` (`onDelete: Restrict`)
    - `assignedById String` → FK to `User.id` (`onDelete: Restrict`)
    - `status String @default("pending")` — `@@check` in `('pending', 'in_progress', 'completed', 'declined')`
    - `recommendation String?` — `@@check` in `('approve', 'minor_revisions', 'major_revisions', 'reject')`
    - `commentsToAuthor String?`
    - `commentsToEditor String?`
    - `dueAt TimestampJsDate(3)` (default 30 days from assignment per editorial guidelines)
    - `completedAt TimestampJsDate(3)?`
    - `createdAt TimestampJsDate(3) @default(now())`
    - `updatedAt TimestampJsDate(3) @onCreate(now()) @onUpdate(now())`
    - Indexes: `[submissionId]`, `[reviewerId, status]`, unique `[submissionId, reviewerId]`.

### Enum i18n Contract

Per `AGENTS.md` and `backend/AGENTS.md`, every backend enum must have matching translation keys in **all** locale files (`frontend/src/i18n/locales/en-US.json`, sorted alphabetically) and be rendered via `t(..., { defaultValue: value })`:

- `submissions.status.{queued, in_review, revisions_required, approved, rejected, published}`
- `submissions.section.{editorial, artigos, entrevistas, traducoes, resenhas}`
- `submissions.fileRole.{manuscript, credentials, revision, translation_original, translation_authorization, supplementary}`
- `submissions.reviewStatus.{pending, in_progress, completed, declined}`
- `submissions.reviewRecommendation.{approve, minor_revisions, major_revisions, reject}`
- `submissionErrors.{UNAUTHENTICATED, FORBIDDEN, SUBMISSION_NOT_FOUND, INVALID_SUBMISSION, INVALID_STATUS_TRANSITION, EDITORIAL_SECTION_FORBIDDEN, INVALID_FILE_TYPE, FILE_TOO_LARGE, MISSING_REQUIRED_FILES, RESUBMISSION_NOT_ALLOWED, REVIEWER_ALREADY_ASSIGNED}`

---

## 2. Backend Module (`backend/src/modules/submissions/`)

Follow the module layout used in `backend/src/modules/variants/` and `backend/src/modules/users/`:

```text
backend/src/modules/submissions/
├── dtos/
│   └── index.ts
├── emails/
│   ├── SubmissionConfirmationEmail.tsx
│   ├── SubmissionDecisionEmail.tsx
│   ├── ReviewerAssignedEmail.tsx
│   └── index.ts
├── errors/
│   └── index.ts
├── infra/
│   ├── elysia/
│   │   └── SubmissionController.ts
│   └── storage/
│       └── SubmissionFileStorage.ts
├── repositories/
│   ├── SubmissionRepository.ts
│   └── ReviewAssignmentRepository.ts
└── useCases/
    ├── CreateSubmission.ts
    ├── ListMySubmissions.ts
    ├── GetSubmissionDetail.ts
    ├── UploadSubmissionFile.ts
    ├── SubmitRevision.ts
    ├── ListAdminSubmissions.ts
    ├── AssignReviewer.ts
    ├── SubmitReview.ts
    └── RecordEditorialDecision.ts
```

### DTOs (`dtos/index.ts`)

- Define all schemas with TypeBox (`t.Object` + `.properties` spread; never `t.Intersect` or TypeScript interfaces).
- Derive static types with `typeof XxxDTO.static`.
- Name response schemas `SubmissionReturn`, `SubmissionSummaryReturn`, `SubmissionFileReturn`, `ReviewAssignmentReturn`, `SubmissionError`.
- Pass response schemas under `response:` (never `result:`) in Elysia routes so OpenAPI and Kubb emit typed clients.

### File Upload & Storage (`infra/storage/SubmissionFileStorage.ts`)

- Validate MIME types and extensions server-side:
    - `manuscript` / `revision`: `.doc`, `.docx`, `.odt`, `.rtf` (explicitly reject `.pdf`).
    - `credentials` / `translation_original` / `translation_authorization` / `supplementary`: `.doc`, `.docx`, `.odt`, `.rtf`, `.pdf`.
- Enforce max file size (e.g., 20 MB) and generate opaque `storageKey` values (`submissions/<submissionId>/<uuid>.<ext>`).
- Abstract storage behind a thin interface backed by local filesystem in dev/test (configurable via env, e.g. `STORAGE_DIR`) and S3/R2-compatible object storage in production.
- Download endpoint (`GET /submissions/:id/files/:fileId`) enforces access control:
    - Author can download their own submission's files.
    - `admin` can download all files.
    - Assigned reviewer can download `manuscript`, `revision`, `translation_original`, and `supplementary`, but **never** `credentials`.

### Endpoints (`infra/elysia/SubmissionController.ts`)

Mount `SubmissionController` in `backend/src/api.ts` under prefix `/submissions` with `detail: { tags: ["Submissions"] }` and `GlobalPlugin`.

**Author endpoints (authenticated session required):**

- `POST /submissions` — Create a new submission (metadata, coauthors, checklist confirmations). Rejects `section: "editorial"` for non-admin users. Appends `submission.created` to `PrismaOutbox` in the same DB transaction.
- `GET /submissions/mine` — List the authenticated user's submissions (with optional `status` filter and cursor/offset pagination).
- `GET /submissions/:id` — Get full submission detail (author, assigned reviewer with anonymized payload, or admin).
- `POST /submissions/:id/files` — Upload a manuscript, credentials, or supplementary file (`multipart/form-data`).
- `GET /submissions/:id/files/:fileId` — Download a file with role-based blind-review enforcement.
- `POST /submissions/:id/revisions` — Upload a revised manuscript when status is `revisions_required`; transitions status back to `in_review` and appends `submission.status_changed` to outbox.

**Admin / Editorial endpoints (`user.role === "admin"` required):**

- `GET /submissions/admin` — List all submissions with `view` (`queue` = `queued`/`in_review`/`revisions_required`, `approved` = `approved`, `archive` = `rejected`/`published`), `section`, `status`, and search filters.
- `POST /submissions/admin/:id/reviewers` — Assign a reviewer (`reviewerId`, optional `dueAt`), transition `queued` → `in_review` if needed, and append `submission.reviewer_assigned` to outbox.
- `PATCH /submissions/admin/:id/decision` — Record editorial decision (`in_review`, `revisions_required`, `approved`, `rejected`, `published`) with `decisionNotes`. Enforces valid state transitions (cannot transition out of `rejected`). Appends `submission.status_changed` to outbox.

**Reviewer endpoints (authenticated user with active `ReviewAssignment`):**

- `GET /submissions/reviews/assigned` — List submissions assigned to the current user (anonymized: no author identity or credentials).
- `POST /submissions/reviews/:assignmentId` — Submit peer review (`recommendation`, `commentsToAuthor`, `commentsToEditor`), marking the assignment `completed`.

### Transactional Outbox, Broker Queues & Email Worker

- Append domain events inside `createPrismaUnitOfWork(db)` transactions via `PrismaOutbox`:
    - `submission.created` → sends `SubmissionConfirmationEmail` (protocol code, title, section, timestamp) to the submitting author.
    - `submission.status_changed` → sends `SubmissionDecisionEmail` (new status, editorial notes) to the submitting author.
    - `submission.reviewer_assigned` → sends `ReviewerAssignedEmail` (anonymized title, section, due date, link) to the assigned reviewer.
- Register durable queues in `backend/src/shared/infra/broker/queues.ts`:
    - `"submission-emails": "submission.*"`
- Consume `"submission-emails"` in `backend/src/worker-app.ts` with idempotency via `ProcessedMessage` (`consumer: "submission-emails"`, `eventId: event.id`), rendering React Email templates using `EmailLayout` and `emailBranding` and sending through `mailer` / `mailSender`.

---

## 3. OpenAPI Export & Kubb SDK Regeneration

Follow the `backend-endpoint-sdk` skill after controller and DTO changes:

1. Run `bun --filter backend export` to emit the updated OpenAPI spec into `backend/out/`.
2. Run the frontend Kubb generation script to regenerate `frontend/src/lib/api/generated/`.
3. Never hand-edit generated files (blocked by `scripts/agent-hooks/block-generated-edits.ts`).

---

## 4. Frontend Integration (`frontend/`)

Follow `tanstack-route-files` when adding routes and `ui-screenshot-validation` before reporting completion.

### Routes & Views

1. **`/submissions/` (`frontend/src/routes/submissions/index.tsx`)**
    - Replace the external OJS links (`newSubmission` and `pendingSubmissions`) with internal TanStack Router links to `/submissions/new` and `/submissions/pending`.
2. **`/submissions/new` (`frontend/src/routes/submissions/new.tsx`)**
    - Authenticated multi-step submission wizard:
        - Step 1: Section selection (hiding `editorial` for non-admin), submission conditions checklist, blind-review confirmation, copyright agreement.
        - Step 2: Manuscript metadata (title, title EN, abstract, abstract EN, 3–5 keywords PT/EN, comments to editor).
        - Step 3: Author credentials (affiliation, academic title, address, bio, Lattes URL, ORCID URL) & dynamic coauthors list.
        - Step 4: File uploads — anonymous manuscript (`.doc`/`.docx`/`.odt`/`.rtf`, rejecting `.pdf`), supplementary credentials file, and (for `traducoes`) original text + authorization PDF.
        - Step 5: Review & submit → shows protocol code and confirmation notice.
    - Use project UI components (no native `<select>` or forbidden `<input>` types per `eslint.config.mjs`).
3. **`/submissions/pending` (`frontend/src/routes/submissions/pending.tsx`)**
    - Authenticated author dashboard listing their submissions using `AlignedGrid`/`AlignedGridItem`/`AlignedSlot` for aligned status/section/protocol rows.
    - Detail view (`/submissions/$id`) showing status timeline, uploaded files, editorial notes, and revision upload form when status is `revisions_required`.
4. **`/admin/submissions/` (`frontend/src/routes/admin/submissions/index.tsx`)**
    - Replace hardcoded mock data with generated Kubb query hooks for `GET /submissions/admin`.
    - Wire tabs/filters: **Fila** (`queued`, `in_review`, `revisions_required`), **Aprovado** (`approved`), and **Arquivo** (`rejected`, `published`), plus section filter.
    - Add submission detail drawer/page (`/admin/submissions/$id`) to download both manuscript and credentials files, assign reviewers, inspect completed reviews, and record editorial decisions.

---

## 5. Integration & E2E Tests

Per `AGENTS.md` and `backend/AGENTS.md`, write integration/E2E tests only (no unit tests) in `backend/tests/submissions.integration.test.ts`, executed via `scripts/test-runner.ts` against disposable local Postgres/Redis/RabbitMQ:

- Author creates a submission, uploads anonymous manuscript + credentials file, and receives a `200` response with a `protocolCode` and `queued` status.
- Rejects `.pdf` uploads for the `manuscript` role (`422` / `INVALID_FILE_TYPE`).
- Rejects `editorial` section submission from a non-admin user (`403` / `EDITORIAL_SECTION_FORBIDDEN`).
- Verifies `submission.created` outbox event is persisted in the same transaction and processed idempotently by the email consumer.
- Admin lists queue/approved/archive views, assigns a reviewer, and transitions status (`queued` → `in_review` → `revisions_required` → `in_review` → `approved` → `published`).
- Assigned reviewer can fetch anonymized submission detail and download the manuscript, but gets `403` when attempting to download the `credentials` file or view author identity.
- Rejected submission cannot be transitioned back or resubmitted (`409` / `INVALID_STATUS_TRANSITION`).
- Unauthenticated and non-admin callers receive `401` / `403` on protected and admin endpoints.

---

## 6. Implementation Checklist (Grouped by Epic)

### Epic 1 — Schema, Migration & i18n Enum Contract

- [ ] Add `Submission`, `SubmissionCoauthor`, `SubmissionFile`, and `ReviewAssignment` models and check constraints to `packages/sql/src/contract.prisma`.
- [ ] Create versioned SQL migration under `packages/sql/migrations/app/` and verify `bun --filter sql export` regenerates TypeBox contracts cleanly.
- [ ] Add all submission status, section, file role, review status/recommendation, and error enum keys (alphabetically sorted) to `frontend/src/i18n/locales/en-US.json`.

### Epic 2 — Backend Module, Storage & Outbox/Emails

- [ ] Implement `backend/src/modules/submissions/dtos/index.ts` and `errors/index.ts` using TypeBox `t.Object` + `.properties` spread.
- [ ] Implement `SubmissionRepository`, `ReviewAssignmentRepository`, and `SubmissionFileStorage` (with MIME/extension and size validation).
- [ ] Implement author, reviewer, and admin use cases enforcing blind-review rules, section permissions, and status transition guards.
- [ ] Implement `SubmissionController` and mount it in `backend/src/api.ts`.
- [ ] Add React Email templates (`SubmissionConfirmationEmail`, `SubmissionDecisionEmail`, `ReviewerAssignedEmail`), register `"submission-emails"` in `backend/src/shared/infra/broker/queues.ts`, and wire the idempotent consumer in `backend/src/worker-app.ts`.

### Epic 3 — OpenAPI Export, SDK Generation & Integration Tests

- [ ] Export OpenAPI spec (`bun --filter backend export`) and regenerate the frontend Kubb SDK (`backend-endpoint-sdk` skill).
- [ ] Add `backend/tests/submissions.integration.test.ts` covering the full lifecycle, blind-review isolation, file validation, state machine guards, and outbox processing, and run it via `scripts/test-runner.ts`.

### Epic 4 — Frontend Author Wizard & Admin Editorial Queue

- [ ] Update `/submissions/` links to point to internal `/submissions/new` and `/submissions/pending` routes.
- [ ] Build `/submissions/new` multi-step submission wizard and `/submissions/pending` (+ `/submissions/$id` detail/revision view) using `AlignedGrid` and generated SDK hooks.
- [ ] Wire `/admin/submissions/` (and `/admin/submissions/$id`) to live queue/approved/archive endpoints, reviewer assignment, file downloads, and editorial decision controls.
- [ ] Run `ui-screenshot-validation` at desktop and mobile widths on `/submissions/`, `/submissions/new`, `/submissions/pending`, and `/admin/submissions/`.
- [ ] Move this plan to `plans/done/0008-submissions-module.md` once all planned code is implemented.
