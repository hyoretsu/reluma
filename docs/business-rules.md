# Business Rules — Aufklärung (Revista de Filosofia)

This file is the source of truth for Aufklärung's product and domain rules. Keep engineering workflow, coding style, and agent operating rules in `AGENTS.md` and `docs/engineering-rules.md`.

## Index

1. [Journal identity & multi-journal branding](#1-journal-identity--multi-journal-branding)
2. [Editorial content (issues, articles, news)](#2-editorial-content-issues-articles-news)
3. [Submissions & editorial workflow](#3-submissions--editorial-workflow)
4. [Access control & roles](#4-access-control--roles)

---

## 1. Journal identity & multi-journal branding

- The default journal is **Aufklärung — Revista de Filosofia** (slug `aufklarung`, UFPB, João Pessoa/PB).
- Runtime branding resolves a journal in priority order:
    1. Explicit portal slug (`?slug=<slug>`),
    2. Request host matching a persisted `Variant.siteUrl`,
    3. Configured `VARIANT` / `VARIANT_SLUG` environment variable,
    4. Canonical Aufklärung fallback (`aufklarung`) with the default light/dark palette.
- At build time, a blank `VARIANT` serves canonical Aufklärung defaults (`branding/defaults/`). A nonempty `VARIANT` must match a persisted `Variant` by lowercase slug; missing records fail preparation.
- Omitted or null branding fields inherit canonical Aufklärung defaults.
- Branding variants do not partition users or business data into isolated tenants unless explicitly modeled per entity.

## 2. Editorial content (issues, articles, news)

- **Issues** represent published volumes/numbers of the journal. At any time, one published issue is designated as the **current issue** (`/issues/current`); all published issues appear in the **archives** (`/issues`).
- **Articles** belong to an issue and carry bibliographic metadata (title, authors, abstract, keywords, section, pages/DOI, and full text or PDF link).
- **News / Announcements** are time-ordered editorial notices displayed on the home page and `/news`.
- Public readers can browse published issues, articles, news, editorial team, index card, about, contact, and privacy pages without authenticating.

## 3. Submissions & editorial workflow

- Authors submit manuscripts through the submissions flow (`/submissions`), following the journal's editorial guidelines.
- Submissions progress through editorial review states before acceptance and assignment to a published issue.
- Editorial decisions and publication state transitions are restricted to authorized editorial/admin roles.

## 4. Access control & roles

- Ordinary users cannot administer branding variants, editorial settings, or promote themselves.
- Only explicitly provisioned administrators/editors may manage variants, issues, articles, news, users, and editorial statistics (`/admin/*`).
- Authentication and session validity are authoritative in PostgreSQL; cached or rate-limited responses never grant or revoke sessions on their own.
