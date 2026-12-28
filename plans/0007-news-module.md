# News / Announcements Module

## Context & Goals

Aufklärung's home page (`/`), news archive (`/news`), and news detail (`/news/$number`) pages currently render 24 hardcoded announcements in the frontend. There is no persistence layer, no admin management surface (`/admin/news`), and no API contract for editorial notices.

This plan delivers the end-to-end **News / Announcements** module:

- Persist news items in PostgreSQL (`packages/sql`) with sequential human-friendly numbers (`number`) so existing `/news/$number` URLs remain stable, plus optional `slug`, `summary`, full `body`, `status` (`draft` | `published`), `pinned`/`featured` flags, `publishedAt`, and `authorId` referencing `User`.
- Expose public read endpoints (list published news with pagination and featured/pinned ordering, fetch single published item by `number`) and admin-only CRUD endpoints (list including drafts, get by `id`, create, update, publish/unpublish, delete) under `backend/src/modules/news/`.
- Cache public news reads in Redis (`RedisCache`) with generation-based invalidation on every write (`afterCommit`).
- Export the updated OpenAPI schema and regenerate the Kubb frontend SDK.
- Replace hardcoded data in `/`, `/news`, and `/news/$number` with generated React Query hooks, and build `/admin/news` for editorial management.
- Cover all public, admin, authorization, validation, and cache-invalidation flows with disposable integration tests (`backend/tests/news.integration.test.ts` — integration/E2E only, no unit tests).

All changes and validation stay local; migrations are versioned in Git and never applied to external databases.

---

## 1. Database Schema & Migrations (`packages/sql`)

### Model: `News` in `packages/sql/src/contract.prisma`

Add a `News` model inside `namespace public` (matching `Variant` and `User` conventions):

```prisma
model News {
    @@check(expression: sql`(status = ANY (ARRAY['draft'::text, 'published'::text]))`, map: "News_status_check")
    @@check(expression: sql`(number > 0)`, map: "News_number_check")
    id          String             @id @onCreate(uuid(4))
    number      Int
    @@index([number], unique: true, map: "News_number_key")
    slug        String?
    @@index([slug], unique: true, map: "News_slug_key")
    title       String
    summary     String?
    body        String
    status      String             @default("draft")
    pinned      Boolean            @default(false)
    featured    Boolean            @default(false)
    publishedAt TimestampJsDate(3)?
    authorId    String?
    createdAt   TimestampJsDate(3) @default(now())
    updatedAt   TimestampJsDate(3) @onCreate(now()) @onUpdate(now())

    author User? @relation(fields: [authorId], references: [id], onDelete: SetNull, onUpdate: Cascade, index: false)

    @@index([status, pinned, publishedAt, number], map: "News_public_feed_idx")
    @@index([authorId], map: "News_authorId_idx")
}
```

Also add the inverse relation `news News[]` on `User` in `packages/sql/src/contract.prisma`.

**Design notes:**

- `number`: positive unique integer (`1`, `2`, …, `24`, …) used in `/news/$number` URLs. Assigned automatically on create (`MAX(number) + 1`, with retry/conflict handling on unique violation) or optionally accepted during historical seeding.
- `slug`: optional lowercase kebab-case identifier (`^[a-z0-9]+(-[a-z0-9]+)*$`) for future canonical URLs; nullable unique in Postgres allows multiple `NULL`s.
- `summary`: optional short excerpt displayed on `/` and `/news` cards (falls back to truncated `body` when omitted).
- `status`: `'draft' | 'published'` enforced via `@@check`. Enums are frontend-translatable contracts — add `news.status.draft` and `news.status.published` to every locale file under `frontend/src/i18n/locales/`.
- `pinned` / `featured`: `pinned` keeps an announcement at the top of `/news`; `featured` marks the announcement highlighted on the homepage (`/`).
- `publishedAt`: set automatically to `now()` when transitioning to `published` if not explicitly provided; preserved on subsequent edits; cleared or retained per admin choice when reverting to `draft`.
- `authorId`: nullable FK to `user.id` (`ON DELETE SET NULL`), populated from the authenticated admin's `session.user.id` on create.

### Migration & Contract Generation Steps

1. Edit `packages/sql/src/contract.prisma`.
2. Run `bun --filter sql run export` to emit `packages/sql/out/prisma/contract.json` and regenerate `packages/sql/out/typebox/`.
3. Plan the migration with `bun --filter sql run migrate` (generates `packages/sql/migrations/app/<timestamp>_add_news/` and updates snapshots).
4. Verify with `bun --filter sql run migration:check` and apply locally against the disposable/local dev database via `bun --filter sql run migrate:deploy` (confirming `DATABASE_URL` host is local).
5. Optionally add an idempotent seed helper in `packages/sql/src/seed/` to import the 24 historical Aufklärung announcements (numbers `1`–`24`, `status: "published"`, historical `publishedAt` dates) using upsert-by-`number` so local dev environments start with real content.

---

## 2. Backend Module (`backend/src/modules/news/`)

Follow the exact structure of `backend/src/modules/variants/`:

```
backend/src/modules/news/
├── dtos/
│   └── index.ts
├── infra/
│   └── elysia/
│       └── NewsController.ts
├── repositories/
│   └── NewsRepository.ts
└── useCases/
    └── ManageNews.ts
```

### DTOs (`backend/src/modules/news/dtos/index.ts`)

Use TypeBox (`t` from `"elysia"`), compose with `.properties` spreads (never `t.Intersect`), and derive types via `typeof Xxx.static`. Refine generated `NewsPlain`, `NewsPlainInputCreate`, and `NewsPlainInputUpdate` from `"sql/typebox"`:

- `NewsStatus = t.Union([t.Literal("draft"), t.Literal("published")])`
- `NewsAuthorReturn = t.Object({ id: t.String(), name: t.String() })`
- `NewsFields`:
    - `title`: `t.String({ minLength: 1, maxLength: 300, pattern: "\\S" })`
    - `summary`: `t.Optional(t.Nullable(t.String({ maxLength: 1000 })))`
    - `body`: `t.String({ minLength: 1, pattern: "\\S" })`
    - `slug`: `t.Optional(t.Nullable(t.String({ maxLength: 120, pattern: "^[a-z0-9]+(-[a-z0-9]+)*$" })))`
    - `status`: `t.Optional(NewsStatus)` (defaults to `"draft"` on create)
    - `pinned`: `t.Optional(t.Boolean())`
    - `featured`: `t.Optional(t.Boolean())`
    - `publishedAt`: `t.Optional(t.Nullable(t.String({ format: "date-time" })))`
- `CreateNewsBody`: omits `id`, `number`, `authorId`, `createdAt`, `updatedAt` from `NewsPlainInputCreate` and spreads `NewsFields.properties` (`additionalProperties: false`).
- `UpdateNewsBody`: omits server-owned fields and spreads `t.Partial(NewsFields).properties` (`additionalProperties: false`).
- `ListNewsQuery`: extends `PaginationQuery` from `@/shared/types/pagination` with `featured: t.Optional(t.BooleanString())` and (admin only) `status: t.Optional(NewsStatus)`.
- `NewsReturn`: serialized domain object (`id`, `number`, `slug`, `title`, `summary`, `body`, `status`, `pinned`, `featured`, `publishedAt: t.Nullable(t.String())`, `author: t.Nullable(NewsAuthorReturn)`, `createdAt: t.String()`, `updatedAt: t.String()`).
- `NewsListReturn`: `{ ...PaginatedResponse.properties, items: t.Array(NewsReturn) }`.
- `NewsError = t.Object({ error: t.String() })` with explicit error codes (`INVALID_NEWS`, `DUPLICATE_NEWS_SLUG`, `NEWS_NOT_FOUND`, `UNAUTHENTICATED`, `FORBIDDEN`).

### Repository (`backend/src/modules/news/repositories/NewsRepository.ts`)

Register `news: NewsRepository` in `Repositories` (`backend/src/shared/repositories/index.ts`) and `buildPrismaRepositories` (`backend/src/shared/repositories/prisma/index.ts`).

Methods:

- `listPublished({ page, limit, featured })`: filters `status: "published"`, optional `featured: true`, orders by `pinned DESC, publishedAt DESC, number DESC`, returns `{ items, total, pages }` with joined `author` (`id`, `name`).
- `findPublishedByNumber(number: number)`: returns published item with `author` or `undefined`.
- `listAdmin({ page, limit, status })`: returns all items (or filtered by `status`), ordered by `pinned DESC, createdAt DESC`, with pagination metadata.
- `findById(id: string)`: returns item by `id` regardless of status, or `undefined`.
- `nextNumber()`: computes `COALESCE(MAX(number), 0) + 1` inside the write transaction.
- `create(data: CreateNewsBody & { authorId: string; number: number; publishedAt: Date | null })`.
- `update(id: string, data: UpdateNewsBody & { publishedAt?: Date | null })`.
- `delete(id: string)`.

### Use Case (`backend/src/modules/news/useCases/ManageNews.ts`)

Encapsulates business rules, transactions (`uow.run`), and cache invalidation:

- **Cache scope**: `"news"` via `RedisCache` (`@/shared/infra/cache`).
    - `listPublished` caches under key `published:p=${page}:l=${limit}:f=${featured ?? "any"}`.
    - `findPublishedByNumber` caches under key `number:${number}`.
    - Every mutation (`create`, `update`, `delete`) registers `afterCommit(() => cache.invalidate("news"))` so stale public reads are never served after commit and failed transactions never invalidate cache.
- **Publication timestamp rule**: when creating with `status === "published"` and no `publishedAt`, set `publishedAt = new Date()`. When updating `status` from `"draft"` to `"published"` with no existing or provided `publishedAt`, set `publishedAt = new Date()`.
- **Sequential numbering**: allocates `nextNumber()` inside `uow.run(...)`.

### Controller (`backend/src/modules/news/infra/elysia/NewsController.ts`)

Mount in `backend/src/server.ts` alongside `VariantController` and `BrandingController`.

Split into two route groups under prefix `/news` (tag `"News"`):

**Public endpoints (no auth required):**

| Method | Path            | Response                                | Notes                                                               |
| ------ | --------------- | --------------------------------------- | ------------------------------------------------------------------- |
| `GET`  | `/news`         | `200: NewsListReturn`, `422: NewsError` | Published only; supports `?page`, `?limit`, `?featured=true`.       |
| `GET`  | `/news/:number` | `200: NewsReturn`, `404/422: NewsError` | Published only; numeric param; returns `404` for drafts or missing. |

**Admin endpoints (session + `role === "admin"` check, identical to `VariantController`):**

| Method   | Path              | Response                                            | Notes                                           |
| -------- | ----------------- | --------------------------------------------------- | ----------------------------------------------- |
| `GET`    | `/news/admin`     | `200: NewsListReturn`, `401/403/422: NewsError`     | Lists drafts + published; optional `?status=`.  |
| `GET`    | `/news/admin/:id` | `200: NewsReturn`, `401/403/404: NewsError`         | Fetch any news item by UUID for editing.        |
| `POST`   | `/news/admin`     | `200: NewsReturn`, `401/403/409/422: NewsError`     | Creates item with `authorId = session.user.id`. |
| `PATCH`  | `/news/admin/:id` | `200: NewsReturn`, `401/403/404/409/422: NewsError` | Updates fields, status, pinned/featured flags.  |
| `DELETE` | `/news/admin/:id` | `200: { id }`, `401/403/404: NewsError`             | Deletes item and invalidates public cache.      |

**Authorization & error handling:**

- Verify session via `auth.api.getSession({ headers: request.headers })` → `401 UNAUTHENTICATED`.
- Query `db.orm.public.User.where({ id: session.user.id }).select("role").first()` → `403 FORBIDDEN` unless `user?.role === "admin"`.
- Map Elysia `VALIDATION` errors to `422 INVALID_NEWS` and PostgreSQL unique constraint violations (`23505` / `P2002`) on `slug` to `409 DUPLICATE_NEWS_SLUG`.
- Always pass response schemas under `response:` (never `result:`) so OpenAPI and Kubb generate typed SDK responses.

---

## 3. OpenAPI Export & Kubb SDK Regeneration

Follow the `backend-endpoint-sdk` skill:

1. Run `bun --filter backend run export` to regenerate `backend/out/openapi.json` (verify `/news`, `/news/{number}`, and `/news/admin*` appear with typed schemas, no `any`).
2. Run `bun --filter frontend run generate` to regenerate Kubb hooks and TypeScript types under `frontend/src/lib/api/generated/`.
3. Never hand-edit generated files.

---

## 4. Frontend Integration

### i18n Synchronization

Update **all** locale files under `frontend/src/i18n/locales/` (currently `en-US.json`, keeping keys alphabetically sorted):

- `news.status.draft`, `news.status.published` (enum translations rendered via `t(\`news.status.\${item.status}\`, { defaultValue: item.status })`).
- Admin news management labels, form fields, empty states, confirmation dialogs, and error messages (`aufklarung.admin.news.*`).

### Public Pages

1. **Homepage (`frontend/src/routes/index.tsx`)**:
    - Replace the hardcoded CAPES/CNPq announcement card with a query to `GET /news?featured=true&limit=1` (falling back to the latest published announcement `GET /news?limit=1` if none is marked `featured`).
    - Display `title`, formatted `publishedAt`, `summary ?? body`, and link to `/news/${item.number}`.
2. **News Archive (`frontend/src/routes/news/index.tsx`)**:
    - Remove the hardcoded `newsItems` array.
    - Fetch from `GET /news` with pagination controls (`page`, `limit`).
    - Render pinned indicator when `item.pinned` is true, formatted `publishedAt`, `summary ?? body`, and link to `/news/${item.number}`.
3. **News Detail (`frontend/src/routes/news/$number/index.tsx`)**:
    - Remove the hardcoded `newsItems` record.
    - Fetch from `GET /news/:number` (parsing `number` param; throw `notFound()` on invalid number or `404`).
    - Render `title`, `publishedAt`, optional author name, and `body` paragraphs.

### Admin Page (`/admin/news`)

Follow the `tanstack-route-files` skill when adding routes under `frontend/src/routes/admin/news/`:

- Create `frontend/src/routes/admin/news/index.tsx`:
    - Guarded by admin auth (consistent with `/admin/issues` and `/admin/submissions`).
    - Table/list of all announcements (drafts + published) with status filter, status badge (translated via `t()`), pinned/featured badges, published date, and actions (create, edit, publish/unpublish toggle, delete with confirmation modal — never native `alert`/`confirm`).
    - Create/edit dialog or form using existing UI primitives (no native `<select>` or forbidden `<input>` types) wired to `POST /news/admin`, `PATCH /news/admin/:id`, and `DELETE /news/admin/:id`, invalidating the TanStack Query news keys on success.
- Add `/admin/news` navigation entry where other `/admin/*` links are listed.
- Visually validate all changed pages at desktop and mobile widths (`ui-screenshot-validation` skill).

---

## 5. Integration Tests (`backend/tests/news.integration.test.ts`)

Run via the disposable test runner (`bun --filter backend run test:integration` — local PostgreSQL/Redis only, no unit tests):

- **Authorization**:
    - Unauthenticated requests to `/news/admin*` return `401`.
    - Authenticated non-admin (`role: "user"`) requests to `/news/admin*` return `403`.
    - Revoking admin role immediately returns `403` on subsequent requests.
- **Validation & conflicts**:
    - Blank `title` or `body`, invalid `slug` format, or invalid `status` return `422`.
    - Duplicate `slug` returns `409`.
- **Public visibility & lifecycle**:
    - Draft created by admin is visible in `GET /news/admin` and `GET /news/admin/:id`, but excluded from `GET /news` and returns `404` on `GET /news/:number`.
    - Publishing sets `publishedAt` automatically and exposes the item in `GET /news` and `GET /news/:number`.
    - Sequential `number` increments monotonically across creates.
    - `pinned` items sort ahead of non-pinned items; `?featured=true` filters to featured published items.
    - Pagination (`page`, `limit`) returns accurate `total`, `pages`, and `items`.
- **Cache invalidation**:
    - Reading `GET /news` and `GET /news/:number` populates Redis cache; subsequent admin `PATCH` or `DELETE` immediately reflects updated/removed data on the next public read.

---

## 6. Implementation Checklist

### Epic 1 — Database Schema & Migration

- [x] Add `News` model, constraints, indexes, and `User.news` relation to `packages/sql/src/contract.prisma`.
- [x] Run `bun --filter sql run export` to emit Prisma contract and TypeBox schemas.
- [x] Plan and verify migration (`bun --filter sql run migrate`, `bun --filter sql run migration:check`) and apply to local dev DB.
- [x] Add idempotent seed for the 24 historical Aufklärung announcements in `packages/sql/src/seed/`.

### Epic 2 — Backend News Module

- [ ] Add TypeBox DTOs in `backend/src/modules/news/dtos/index.ts`.
- [ ] Implement `NewsRepository` in `backend/src/modules/news/repositories/NewsRepository.ts` and register it in `backend/src/shared/repositories/index.ts` and `backend/src/shared/repositories/prisma/index.ts`.
- [ ] Implement `ManageNews` use case with Redis caching and `afterCommit` invalidation in `backend/src/modules/news/useCases/ManageNews.ts`.
- [ ] Implement `NewsController` (public + admin routes) in `backend/src/modules/news/infra/elysia/NewsController.ts` and mount it in `backend/src/server.ts`.

### Epic 3 — OpenAPI, SDK & Integration Tests

- [ ] Export OpenAPI spec (`bun --filter backend run export`) and regenerate Kubb SDK (`bun --filter frontend run generate`).
- [ ] Write and run `backend/tests/news.integration.test.ts` through the disposable test runner (`bun --filter backend run test:integration`).

### Epic 4 — Frontend Integration & Admin UI

- [ ] Add synchronized i18n keys (`news.status.*`, `aufklarung.admin.news.*`) to all locale files in `frontend/src/i18n/locales/`.
- [ ] Wire `/` (`frontend/src/routes/index.tsx`), `/news` (`frontend/src/routes/news/index.tsx`), and `/news/$number` (`frontend/src/routes/news/$number/index.tsx`) to the generated SDK hooks and remove hardcoded news data.
- [ ] Build `/admin/news` (`frontend/src/routes/admin/news/index.tsx`) for creating, editing, publishing/unpublishing, pinning/featuring, and deleting announcements.
- [ ] Validate UI at desktop and mobile widths (`ui-screenshot-validation`) and run affected build/type-check before integrating.
