# Issues & Articles Backend Module

## Context & Goals

Aufklärung currently renders its journal archives (`/issues`), current issue redirect (`/issues/current`), issue detail page (`/issues/$number`), and article listings (`frontend/src/components/Issue/`) from hardcoded mock arrays, while `/admin/issues` is an empty placeholder and `/issues/$number/articles/$articleId` does not yet exist.

This plan delivers the end-to-end **Issues & Articles** module:

- Persistent PostgreSQL schema (`Issue` and `Article` models, `ArticleSection` enum) in `packages/sql`.
- Public read API and administrator/editor CRUD API in `backend/src/modules/issues/` following the repository's Elysia + TypeBox + UnitOfWork conventions.
- Redis caching for public read endpoints with transactional after-commit invalidation on mutations, plus atomic view-count increments.
- OpenAPI contract emission and Kubb SDK regeneration for the frontend.
- Full frontend integration across `/issues`, `/issues/current`, `/issues/$number`, `/issues/$number/articles/$articleId`, and `/admin/issues`, with synchronized i18n keys for all new strings and backend enums.
- Disposable integration tests in `backend/tests/issues.integration.test.ts` (no unit tests).

All changes and validation stay local; migrations are versioned and never applied to external/remote databases.

---

## 1. Database Schema & Migrations (`packages/sql`)

Active schema: `packages/sql/src/contract.prisma` (Prisma 8 contract format under `namespace public`).

### Enum: `ArticleSection`

```prisma
enum ArticleSection {
    EDITORIAL
    ARTICLES
    INTERVIEWS
    TRANSLATIONS
    REVIEWS
}
```

### Model: `Issue`

```prisma
model Issue {
    id          String             @id @onCreate(uuid(4))
    number      Int
    volume      Int
    issueLabel  String             // e.g. "1", "2", "3", "Especial", "esp."
    year        Int
    title       String
    subtitle    String?
    description String?
    coverUrl    String?
    publishedAt TimestampJsDate(3)?
    isCurrent   Boolean            @default(false)
    createdAt   TimestampJsDate(3) @default(now())
    updatedAt   TimestampJsDate(3) @onCreate(now()) @onUpdate(now())

    articles Article[]

    @@index([number], unique: true, map: "Issue_number_key")
    @@index([isCurrent], map: "Issue_isCurrent_idx")
    @@index([publishedAt], map: "Issue_publishedAt_idx")
    @@check(expression: sql`(number > 0)`, map: "Issue_number_positive_check")
    @@check(expression: sql`(volume > 0)`, map: "Issue_volume_positive_check")
    @@check(expression: sql`(year >= 1900)`, map: "Issue_year_check")
}
```

- **Display formatting**: The frontend formats the volume string (e.g. `v. ${volume} n. ${issueLabel} (${year})`) consistently from structured fields rather than storing an unparsed string.
- **Draft vs. Published**: `publishedAt == null` represents an unpublished draft visible only to admins/editors; public endpoints filter `publishedAt IS NOT NULL`.
- **Single Current Issue invariant**: Enforced at two layers:
    1. Database-level partial unique index in the generated migration: `CREATE UNIQUE INDEX "Issue_single_current_key" ON "Issue" ("isCurrent") WHERE "isCurrent" = true;`
    2. Transactional update in `IssueRepository` / `ManageIssues`: when setting `isCurrent: true` on an issue (which must have `publishedAt` set), clear `isCurrent = false` on any previously current issue inside the same `withTransaction` block before updating the target issue.

### Model: `Article`

```prisma
model Article {
    id          String             @id @onCreate(uuid(4))
    issueId     String
    section     ArticleSection     @default(ARTICLES)
    position    Int                @default(0)
    title       String
    authors     String[]
    abstract    String?
    keywords    String[]
    pages       String?            // e.g. "p.7-10" or "7-10"
    doi         String?
    pdfUrl      String?
    fullText    String?
    views       Int                @default(0)
    publishedAt TimestampJsDate(3)?
    createdAt   TimestampJsDate(3) @default(now())
    updatedAt   TimestampJsDate(3) @onCreate(now()) @onUpdate(now())

    issue Issue @relation(fields: [issueId], references: [id], onDelete: Cascade, onUpdate: Cascade, index: false)

    @@index([issueId, section, position], map: "Article_issueId_section_position_idx")
    @@index([doi], unique: true, map: "Article_doi_key")
    @@check(expression: sql`(position >= 0)`, map: "Article_position_non_negative_check")
    @@check(expression: sql`(views >= 0)`, map: "Article_views_non_negative_check")
}
```

### Migration & Contract Steps

1. Add `ArticleSection`, `Issue`, and `Article` to `packages/sql/src/contract.prisma`.
2. Run `bun run --filter sql export` to emit `packages/sql/out/prisma/contract.json` and regenerate `packages/sql/out/typebox/` (`IssuePlain`, `ArticlePlain`, etc.).
3. Run `bun run --filter sql migrate` (`prisma migration plan`) to generate the versioned migration under `packages/sql/migrations/app/`.
4. Verify the partial unique index (`Issue_single_current_key`) is included in the migration and validate with `bun run --filter sql migration:check`.
5. Optionally add seed helper entries in `packages/sql/src/seed/index.ts` for local development (explicit invocation only; never run automatically on startup).

---

## 2. Backend Module (`backend/src/modules/issues/`)

Follow the `backend/src/modules/variants/` and `backend/src/modules/branding/` conventions: TypeBox DTOs (no `t.Intersect`), `XxxReturn`/`XxxResult` response schemas passed under `response:`, repository + `KernelUnitOfWork`, and Elysia controller registered in `backend/src/server.ts`.

### Directory Layout

```text
backend/src/modules/issues/
├── dtos/
│   └── index.ts
├── infra/
│   └── elysia/
│       ├── IssueController.ts
│       └── index.ts
├── repositories/
│   ├── IssueRepository.ts
│   └── ArticleRepository.ts
└── useCases/
    ├── GetPublicIssues.ts
    ├── ManageIssues.ts
    └── ManageArticles.ts
```

### Unit of Work Registration

- Add `issues: IssueRepository` and `articles: ArticleRepository` to `Repositories` in `backend/src/shared/repositories/index.ts`.
- Instantiate both in `buildPrismaRepositories(db)` in `backend/src/shared/repositories/prisma/index.ts`.

### DTOs (`backend/src/modules/issues/dtos/index.ts`)

- Compose with `t.Object({ ... })` and `.properties` spreads; derive TypeScript types via `typeof XxxDTO.static`.
- Reuse generated `IssuePlain`, `IssuePlainInputCreate`, `ArticlePlain`, `ArticlePlainInputCreate` from `sql/typebox` where appropriate, refining with HTTP validation constraints (e.g. `https?://` URL pattern for `coverUrl` and `pdfUrl`, non-whitespace `title`, `authors` non-empty array of non-empty strings, valid `ArticleSection` union).
- Core DTOs:
    - `ArticleSectionSchema`: `t.Union([t.Literal("EDITORIAL"), t.Literal("ARTICLES"), t.Literal("INTERVIEWS"), t.Literal("TRANSLATIONS"), t.Literal("REVIEWS")])`
    - `IssueSummaryReturn`: issue metadata (`id`, `number`, `volume`, `issueLabel`, `year`, `title`, `subtitle`, `description`, `coverUrl`, `publishedAt`, `isCurrent`, `articleCount`, `createdAt`, `updatedAt`).
    - `ArticleSummaryReturn`: article metadata for issue table of contents (`id`, `issueId`, `section`, `position`, `title`, `authors`, `pages`, `doi`, `pdfUrl`, `views`, `publishedAt`).
    - `ArticleDetailReturn`: `ArticleSummaryReturn` fields + `abstract`, `keywords`, `fullText`, `createdAt`, `updatedAt`, plus parent `issue` summary (`id`, `number`, `volume`, `issueLabel`, `year`, `title`).
    - `IssueDetailReturn`: `IssueSummaryReturn` fields + `articles: t.Array(ArticleSummaryReturn)` (ordered by `section` display order, then `position` asc, then `createdAt` asc).
    - `CreateIssueBody`, `UpdateIssueBody` (with `additionalProperties: false`).
    - `CreateArticleBody`, `UpdateArticleBody` (with `additionalProperties: false`).
    - `ListIssuesQuery`: optional pagination/filtering (`includeDrafts` ignored on public routes; `year`, `page`, `limit`).
    - `IssueError`: `t.Object({ error: t.String() })` with explicit error codes (`UNAUTHENTICATED`, `FORBIDDEN`, `INVALID_ISSUE`, `INVALID_ARTICLE`, `ISSUE_NOT_FOUND`, `ARTICLE_NOT_FOUND`, `DUPLICATE_ISSUE_NUMBER`, `DUPLICATE_ARTICLE_DOI`, `CANNOT_SET_DRAFT_AS_CURRENT`).

### Endpoints (`IssueController.ts`)

Register `IssueController` in `backend/src/server.ts` with `detail: { tags: ["Issues"] }` and `prefix: "/issues"`.

#### Public Read Endpoints (no authentication required)

| Method & Path                             | Description                                                                                                                                              | Response                                                         |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `GET /issues`                             | List all published issues ordered by `number` desc (`publishedAt IS NOT NULL`).                                                                          | `200: t.Array(IssueSummaryReturn)`                               |
| `GET /issues/current`                     | Get the current published issue (`isCurrent = true`, fallback to latest published issue by `number` desc if none flagged) with its articles.             | `200: IssueDetailReturn`, `404: IssueError`                      |
| `GET /issues/:number`                     | Get a published issue by `number` (positive integer) with its articles.                                                                                  | `200: IssueDetailReturn`, `404: IssueError`, `422: IssueError`   |
| `GET /issues/:number/articles/:articleId` | Get a single article belonging to published issue `:number`. Increments `views` atomically (best-effort, non-blocking or single `UPDATE ... RETURNING`). | `200: ArticleDetailReturn`, `404: IssueError`, `422: IssueError` |

#### Admin / Editor Endpoints (require authenticated session with `role` in `["admin", "editor"]`)

Follow `VariantController.ts`: resolve session via `auth.api.getSession({ headers: request.headers })`, return `401 UNAUTHENTICATED` if absent, query `db.orm.public.User.where({ id: session.user.id }).select("role").first()`, return `403 FORBIDDEN` if `role !== "admin" && role !== "editor"`.

| Method & Path                                 | Description                                                                                                    | Body / Response                                       |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `GET /issues/admin`                           | List all issues (published + drafts) with article counts, ordered by `number` desc.                            | `200: t.Array(IssueSummaryReturn)`                    |
| `GET /issues/admin/:id`                       | Get any issue (including draft) by UUID with all its articles.                                                 | `200: IssueDetailReturn`, `404: IssueError`           |
| `POST /issues`                                | Create a new issue. If `isCurrent: true`, requires `publishedAt` and atomically unsets previous current issue. | `body: CreateIssueBody`, `200: IssueDetailReturn`     |
| `PATCH /issues/:id`                           | Update issue metadata, publish/unpublish, or toggle `isCurrent`.                                               | `body: UpdateIssueBody`, `200: IssueDetailReturn`     |
| `DELETE /issues/:id`                          | Delete an issue and cascade-delete its articles.                                                               | `200: t.Object({ id: t.String() })`                   |
| `POST /issues/:issueId/articles`              | Add an article to an issue.                                                                                    | `body: CreateArticleBody`, `200: ArticleDetailReturn` |
| `PATCH /issues/:issueId/articles/:articleId`  | Update an article (section, position, metadata, PDF URL, full text).                                           | `body: UpdateArticleBody`, `200: ArticleDetailReturn` |
| `DELETE /issues/:issueId/articles/:articleId` | Remove an article from an issue.                                                                               | `200: t.Object({ id: t.String() })`                   |

_(Note: Keep static path `/issues/current` and `/issues/admin` registered before `/:number` so Elysia matches them deterministically.)_

### Caching & Invalidation (`RedisCache`)

- Cache public read responses in `backend/src/shared/infra/cache` (`cache` / `RedisCache`):
    - `issues:public:list` — TTL 5 minutes.
    - `issues:public:current` — TTL 5 minutes.
    - `issues:public:number:${number}` — TTL 5 minutes.
- Do **not** cache `GET /issues/:number/articles/:articleId` (or cache metadata separately from `views`) so view counts stay accurate; increment `views` with a single atomic SQL update (`UPDATE "Article" SET views = views + 1 WHERE id = $1 AND "issueId" = $2 RETURNING ...`).
- Invalidate affected cache keys via `afterCommit` in `withTransaction` on every admin mutation (`create`/`update`/`delete` on issues or articles): always delete `issues:public:list`, `issues:public:current`, and `issues:public:number:${number}` (plus the old `number` if an issue's number changed).

---

## 3. OpenAPI Export & Kubb SDK Regeneration

Follow the `backend-endpoint-sdk` skill:

1. Ensure every controller route specifies `response:` with TypeBox schemas (never `result:`).
2. Run `bun run --filter backend export` to regenerate `backend/out/openapi.json`.
3. Run `bun run --filter frontend generate` to regenerate `frontend/src/lib/api/generated/` via Kubb (`frontend/kubb.config.ts`).
4. Never hand-edit generated files in `frontend/src/lib/api/generated/`.

---

## 4. Frontend Integration

Use the generated Kubb hooks/clients from `@/lib/api` and follow `tanstack-route-files` when adding the new article route.

### Routes & Components

1. **`/issues` (`frontend/src/routes/issues/index.tsx`)**:
    - Remove the hardcoded `issues` array.
    - Fetch published issues from `GET /issues` via the generated SDK (with loading skeleton and empty/error states).
    - Pass structured `number`, `title`, formatted volume string (`v. ${issue.volume} n. ${issue.issueLabel} (${issue.year})`), and `coverUrl` (with fallback placeholder) into `IssueCard`.
2. **`/issues/current` (`frontend/src/routes/issues/current/index.tsx`)**:
    - Replace the hardcoded redirect to `number: "19"` with a live lookup of `GET /issues/current` (either redirecting to `/issues/$number` with the returned current issue's `number`, or rendering `<Issue issue={data} />` directly with a clean empty state if no issue is published yet).
3. **`/issues/$number` (`frontend/src/routes/issues/$number/index.tsx` & `frontend/src/components/Issue/index.tsx`)**:
    - Read `number` from `Route.useParams()` and fetch `GET /issues/:number`.
    - Update `LocationInfo` and `document.title` dynamically from the fetched issue.
    - Refactor `Issue` component to accept the fetched `IssueDetailReturn` as props instead of hardcoded `articles`.
    - Group articles by `ArticleSection` (`EDITORIAL`, `ARTICLES`, `INTERVIEWS`, `TRANSLATIONS`, `REVIEWS`), rendering only non-empty sections with translated headings via `t(\`issue.section.${section}\`, { defaultValue: section })`.
    - Wire each `ArticleCard` link to `/issues/${issue.number}/articles/${article.id}` and wire the PDF button to open `article.pdfUrl` (disabled/hidden when absent).
4. **`/issues/$number/articles/$articleId` (`frontend/src/routes/issues/$number/articles/$articleId/index.tsx`)**:
    - Create the new route following `tanstack-route-files`.
    - Fetch `GET /issues/:number/articles/:articleId`.
    - Display breadcrumb/back link to `/issues/$number`, section badge (translated enum), article title, authors list, pages, DOI link, view count, abstract, keywords pills, PDF download button, and optional full text.
5. **`/admin/issues` (`frontend/src/routes/admin/issues/index.tsx`)**:
    - Keep `beforeLoad: requireAdminBeforeLoad`.
    - Build the editorial management interface using shared UI components (no native `<select>`, no `<input type="number|date|checkbox">`, no `alert`/`confirm`):
        - Issue list table/cards showing volume/number/year, title, draft/published status, current-issue badge, and article count.
        - Create / Edit / Delete Issue drawer or modal (including "Set as current issue" and publish/unpublish controls).
        - Expandable or nested Article management panel per issue to Create / Edit / Delete / reorder articles across sections.

### i18n (`frontend/src/i18n/locales/en-US.json`)

- Add alphabetically sorted keys for:
    - `issue.section.EDITORIAL`, `issue.section.ARTICLES`, `issue.section.INTERVIEWS`, `issue.section.TRANSLATIONS`, `issue.section.REVIEWS`
    - Article detail labels (abstract, keywords, authors, DOI, pages, views, back to issue, download PDF, not found)
    - Admin issues & articles CRUD labels, form fields, confirmation dialogs, and status badges
    - Backend error codes (`ISSUE_NOT_FOUND`, `ARTICLE_NOT_FOUND`, `DUPLICATE_ISSUE_NUMBER`, `DUPLICATE_ARTICLE_DOI`, `CANNOT_SET_DRAFT_AS_CURRENT`, etc.)
- Keep all locale files synchronized (currently `en-US.json`).

### Visual Validation

- Run the `ui-screenshot-validation` skill at desktop and mobile widths on `/issues`, `/issues/current`, `/issues/$number`, `/issues/$number/articles/$articleId`, and `/admin/issues` before reporting frontend completion.

---

## 5. Integration Tests (`backend/tests/issues.integration.test.ts`)

Follow the disposable test runner (`scripts/test-runner.ts` — integration/E2E only, no unit tests), matching `backend/tests/variants.e2e.test.ts`:

- **Auth & RBAC**:
    - Unauthenticated requests succeed on public `GET /issues`, `GET /issues/current`, `GET /issues/:number`, `GET /issues/:number/articles/:articleId`.
    - Unauthenticated requests to admin endpoints return `401`; ordinary `user` role returns `403`; `admin` and `editor` roles succeed.
- **Issue Lifecycle & Invariants**:
    - Create draft issue (`publishedAt: null`) -> visible in `GET /issues/admin`, hidden from public `GET /issues` and `GET /issues/:number` (`404`).
    - Attempting to set `isCurrent: true` on a draft returns `422 CANNOT_SET_DRAFT_AS_CURRENT`.
    - Publish issue and set `isCurrent: true` -> visible in `GET /issues` and returned by `GET /issues/current`.
    - Creating/updating a second published issue with `isCurrent: true` atomically unsets `isCurrent` on the first issue.
    - Duplicate `number` returns `409 DUPLICATE_ISSUE_NUMBER`; invalid payload returns `422`.
- **Article Lifecycle & View Counting**:
    - Create articles across multiple `ArticleSection` values; verify ordering by section and `position`.
    - Duplicate `doi` returns `409 DUPLICATE_ARTICLE_DOI`.
    - Fetching `GET /issues/:number/articles/:articleId` increments `views` atomically.
    - Deleting an issue cascades and removes its articles (`404` afterwards).
- **Cache Invalidation**:
    - Public `GET /issues` and `GET /issues/current` reflect newly created/updated/deleted issues immediately after admin mutations.

Run via: `bun run --filter backend test:integration`

---

## 6. Implementation Checklist (Grouped by Epic)

### Epic 1 — Database Schema & Contract (`packages/sql`)

- [x] Add `ArticleSection` enum, `Issue` model, and `Article` model to `packages/sql/src/contract.prisma`.
- [x] Run `bun run --filter sql export` to emit Prisma 8 contract and TypeBox schemas.
- [x] Generate versioned migration with `bun run --filter sql migrate`, add the partial unique index `Issue_single_current_key`, and verify with `bun run --filter sql migration:check`.
- [x] Commit Epic 1 changes (good point to clear conversation).

### Epic 2 — Backend Module & Integration Tests (`backend`)

- [x] Create `IssueRepository` and `ArticleRepository` and register them in `KernelUnitOfWork` (`backend/src/shared/repositories/index.ts` and `prisma/index.ts`).
- [x] Define TypeBox DTOs in `backend/src/modules/issues/dtos/index.ts`.
- [x] Implement use cases (`GetPublicIssues`, `ManageIssues`, `ManageArticles`) with transactional single-current invariant and `afterCommit` Redis cache invalidation.
- [x] Implement `IssueController` with public read + admin/editor CRUD routes and register it in `backend/src/server.ts`.
- [x] Write and run `backend/tests/issues.integration.test.ts` through the disposable test runner.
- [x] Commit Epic 2 changes (good point to clear conversation).

### Epic 3 — OpenAPI Export & Frontend SDK (`backend` + `frontend`)

- [x] Run `bun run --filter backend export` to update `backend/out/openapi.json`.
- [x] Run `bun run --filter frontend generate` to regenerate Kubb SDK hooks/clients.
- [x] Commit Epic 3 changes (good point to clear conversation).

### Epic 4 — Public & Admin Frontend Integration (`frontend`)

- [x] Add all new i18n keys (including `ArticleSection` enum and error codes) to `frontend/src/i18n/locales/en-US.json`.
- [x] Wire `/issues`, `/issues/current`, `/issues/$number`, and `frontend/src/components/Issue/` to the generated SDK.
- [x] Create `/issues/$number/articles/$articleId` route (`tanstack-route-files`).
- [x] Implement `/admin/issues` CRUD UI for issues and articles.
- [ ] Pending developer validation: run `ui-screenshot-validation` at desktop and mobile widths on all affected routes against a running local dev stack.
- [x] Commit Epic 4 changes and move this plan to `plans/done/0006-issues-articles-module.md`.
