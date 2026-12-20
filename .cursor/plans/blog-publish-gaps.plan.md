---
name: Blog publish gaps
overview: "Close SEO/AEO/schema/IA gaps so Payload posts publish on /blog using @payloadcms/plugin-seo, Next metadata/sitemap/robots, Google BlogPosting JSON-LD, and llmstxt.org /llms.txt — without inquiry, motion, AI, or Projects SEO."
todos:
  - id: T1
    content: "REQ-003 — Media + @payloadcms/plugin-seo on Posts; excerpt, publishedAt, tags, agentSummary, featuredImage"
    status: completed
  - id: T2
    content: "REQ-001/002/010 — Move public routes to /blog; redirects from /posts; retarget preview URLs"
    status: completed
  - id: T3
    content: "REQ-001/008 — Nav Blog link + list/detail UI using excerpt and publishedAt"
    status: completed
  - id: T4
    content: "REQ-004/005 — generateMetadata from meta.* + Google BlogPosting JSON-LD on /blog pages"
    status: completed
  - id: T5
    content: "REQ-006 — Next sitemap.ts + robots.ts for published blog URLs only"
    status: completed
  - id: T6
    content: "REQ-007 — /llms.txt (llmstxt.org); document Google ignores for ranking; no Firecrawl runtime"
    status: completed
  - id: T7
    content: "REQ-009/010 — Vitest for mappers/where/sitemap/llms/redirects; create-article field notes; pnpm verify"
    status: completed
  - id: T8
    content: "VERIFY/REVIEW — refute vs living spec + approved sources; no implement claim without verify"
    status: completed
isProject: false
---

# Blog publish gaps — Implementation Plan

> **For agentic workers:** Do **not** start `/implement-spec` until Rhyguy **explicitly approves this resynced plan**. Prefer task-by-task commits on a branch cut from **`dev`**.

**Goal:** Make the CMS blog publicly publish-ready (SEO Plugin, AEO/`llms.txt`, enriched Posts, `/blog` IA).

**Architecture:** Extend the existing Payload-embedded Next app. Collection slug stays `posts`; public IA is `/blog`. Use official `@payloadcms/plugin-seo` for CMS `meta`. Discovery via Next MetadataRoutes + first-party `/llms.txt` route. JSON-LD follows Google BlogPosting. Same SEO plugin can later cover Projects without a second plugin install (out of scope here).

**Tech Stack:** Next 15 App Router, Payload 3, `@payloadcms/plugin-seo`, Lexical, Vitest, Tailwind/shadcn (existing). **No** Firecrawl runtime dependency.

**Spec:** [`.cursor/docs/specs/blog-publish-gaps.md`](../docs/specs/blog-publish-gaps.md)

**User-visible plan mirror:** Project store `docs/blog-publish-gaps-plan.md`

**Approved sources:** Project store `docs/blog-seo-aeo-sources.md` §1 shortlist (binding). Semrush/Firecrawl supporting only.

## Sources (approved)

| # | Binding source | Plan use |
|---|---|---|
| 1 | Next.js `generateMetadata` + Metadata/OG | T4 |
| 2 | Next.js `sitemap` + `robots` | T5 |
| 3 | [Payload SEO Plugin](https://payloadcms.com/docs/plugins/seo) | T1, T4 — **required**; not hand-rolled `seo` group |
| 4 | Payload Uploads | T1 Media |
| 5 | Payload Drafts (+ Preview for path retarget) | T2, T5–T6 draft exclusion |
| 6 | Payload + Next.js dynamic sitemap guide | T5 Local API pattern; `_status: published` |
| 7 | Google Article / BlogPosting | T4 JSON-LD **primary** |
| 8 | Google AI optimization guide | T6 — document Google ignores `llms.txt` for ranking |
| 9 | llmstxt.org v2.1 | T6 format |
| 10 | site-platform-plan §4 | T2–T3 `/blog` IA |

**Supporting only:** Semrush (editorial/on-page), Firecrawl (optional audit/generation notes — **no** dependency).

## Future: Projects SEO (follow-on epic)

Reuse the **same** `@payloadcms/plugin-seo` config + Next `generateMetadata` + sitemap helpers for Projects / `/work/[slug]` later. Do **not** add a second SEO plugin. **Not in T1–T8.**

## Global Constraints

- Base PRs on **`dev`** (feat→dev→main); cut branch from `dev`
- Human-reviewed copy only; no auto-publish pipelines
- Do not implement inquiry CTA, motion, on-site AI, or Projects SEO
- Do not cut homepage off `portfolioConfig` or conflate post `tags` with Technologies/Skills
- Prefer absolute site URL via existing `getServerURL()` / env pattern
- Sitemap lists only real 200 routes (no fake `/about` page entries)
- Excerpt / `meta.description` fallbacks; no Lexical plaintext extractor in MVP
- Architecture tracer: **N/A — proven**; still ship T1→T4 before T5–T6
- `/llms.txt` is agent discovery, **not** a Google ranking claim

## Review Focus

1. Draft posts leaking into sitemap, `llms.txt`, or anonymous metadata
2. Preview/livePreview still pointing at `/posts` after IA move
3. Hand-rolled `seo` group added beside the SEO plugin (forbidden)
4. Missing Media `alt` on featured/`meta.image`
5. Absolute URL wrong host in OG/canonical/sitemap on preview vs prod
6. Docs claiming `llms.txt` improves Google rankings

## Requirements → tasks

| Requirement | Tasks |
|-------------|-------|
| REQ-001 Canonical `/blog` IA + nav | T2, T3 |
| REQ-002 Published-only + preview | T2, T7 |
| REQ-003 Schema + SEO Plugin + Media | T1 |
| REQ-004 Metadata | T4 |
| REQ-005 JSON-LD (Google) | T4 |
| REQ-006 Sitemap + robots | T5 |
| REQ-007 llms.txt | T6 |
| REQ-008 List UX | T3 |
| REQ-009 Regression / docs | T7 |
| REQ-010 Verify seams | T7, T8 |

## File map (expected)

| Path | Responsibility |
|------|----------------|
| `collections/Media.ts` (create) | Upload collection with required `alt` |
| `collections/Posts.ts` | excerpt, publishedAt, tags, agentSummary, featuredImage; preview → `/blog/...` |
| `payload.config.ts` | Register Media; configure `@payloadcms/plugin-seo` for Posts |
| `lib/posts-public.ts` / `lib/posts.ts` | DTO mapping incl. `meta`, publishedAt, images; sort `-publishedAt` |
| `lib/blog-seo.ts` (create) | `generateMetadata` helpers from `meta.*` + Google BlogPosting JSON-LD (pure) |
| `lib/blog-discovery.ts` (create) | Sitemap entries + llmstxt.org body builder (pure) |
| `app/(frontend)/blog/page.tsx` | Index |
| `app/(frontend)/blog/[slug]/page.tsx` | Detail + metadata + JSON-LD |
| `app/(frontend)/posts/**` | Redirects to `/blog` (or next.config redirects) |
| `app/(frontend)/sitemap.ts` / `robots.ts` | Discovery |
| `app/(frontend)/llms.txt/route.ts` | AEO text |
| `config/portfolio.ts` | Blog nav item |
| `components/navigation.tsx` | Only if path-nav needs a fix |
| `lib/__tests__/*` | Mapper / SEO / discovery / redirect tests |
| create-article / content-ops touch | Mention `meta` + new fields (REQ-009) |

---

### T1 — Media + SEO Plugin + Posts fields (REQ-003)

**Files:** create `collections/Media.ts`; modify `collections/Posts.ts`, `payload.config.ts`; add `@payloadcms/plugin-seo` (pin to Payload major); regenerate types.

**Interfaces:**
- Produces: Media with required `alt`; Posts `excerpt`, `publishedAt`, `tags`, `agentSummary`, `featuredImage`; plugin `meta{title,description,image}` on Posts.
- Does **not** produce a hand-rolled `seo` group.

- [x] Add Media (alt required); register in payload config
- [x] Install/configure `@payloadcms/plugin-seo` for `posts` per [plugin docs](https://payloadcms.com/docs/plugins/seo)
- [x] Add Posts fields (excerpt, publishedAt, tags, agentSummary, featuredImage); keep drafts/versions/schedulePublish
- [x] Admin columns include `publishedAt` / `_status`
- [x] Commit: `feat(cms): Media, SEO plugin, and Posts publish fields`

**Verify:** Admin shows plugin `meta` + new fields; typecheck green.

---

### T2 — `/blog` routes, redirects, preview retarget (REQ-001, REQ-002, REQ-010)

**Sources:** site-platform-plan §4; Payload Preview.

- [x] Implement `/blog` and `/blog/[slug]` using widened helpers
- [x] Permanent redirects `/posts` → `/blog`, `/posts/[slug]` → `/blog/[slug]`
- [x] Point livePreview + preview `path` to `/blog/${slug}`
- [x] Commit: `feat(blog): canonical /blog routes with /posts redirects`

---

### T3 — Nav + list/detail presentation (REQ-001, REQ-008)

- [x] Add `{ name: "Blog", href: "/blog" }` to primary nav
- [x] Index: title, excerpt, publishedAt; detail: date + tags; optional featured image
- [x] Confirm nav from homepage and `/blog` (hash vs path)
- [x] Commit: `feat(blog): nav link and enriched list/detail UI`

---

### T4 — Metadata + JSON-LD (REQ-004, REQ-005)

**Sources:** Next.js generateMetadata/OG; Payload SEO `meta.*`; Google BlogPosting (**primary**).

**Interfaces:**
- Produces: `buildPostMetadata(post, siteUrl)`, `buildBlogPostingJsonLd(post, siteUrl)` reading plugin `meta` + fallbacks.

- [x] Failing Vitest: `meta` → excerpt → title-based description; include `dateModified` when `updatedAt` present
- [x] Implement helpers; wire `generateMetadata` on `/blog` and `/blog/[slug]`
- [x] Emit BlogPosting JSON-LD per Google recommended props
- [x] Commit: `feat(blog): metadata from SEO plugin and BlogPosting JSON-LD`

---

### T5 — Sitemap + robots (REQ-006)

**Sources:** Next.js sitemap/robots; Payload dynamic sitemap guide (published-only where).

- [x] Tests: drafts excluded; `/blog` + published slugs included
- [x] Implement `sitemap.ts` + `robots.ts`
- [x] Commit: `feat(seo): sitemap and robots for blog`

---

### T6 — llms.txt (REQ-007)

**Sources:** llmstxt.org; Google AI optimization guide (document ignore-for-ranking); no Firecrawl runtime.

- [x] Tests: empty posts → valid llmstxt.org-shaped body; with posts → summaries when set
- [x] Implement `GET /llms.txt`
- [x] Document in code comment or content-ops note: Google Search ignores llms.txt for ranking/visibility; file is for agents
- [x] Commit: `feat(aeo): add llms.txt for agent discovery`

---

### T7 — Tests, docs, verify (REQ-009, REQ-010)

- [x] Complete Vitest seams from living spec
- [x] Update create-article / content-ops notes for plugin `meta` + new fields
- [x] Run `pnpm verify`
- [x] Commit: `test(blog): cover publish-gap helpers and verify`

---

### T8 — Separate review pass (VERIFY)

- [x] Refute against each REQ + approved sources table
- [x] Confirm no inquiry/motion/AI/Projects-SEO scope creep; no Firecrawl dep; no hand-rolled `seo` group
- [x] Hand off for Rhyguy preview check before prod publish ops

## Handoff / Progress

| Field | Value |
|-------|-------|
| Phase | **Implemented** on `cursor/blog-publish-gaps-31f7` — `pnpm verify` green |
| Done | T1–T8: Media + SEO plugin, `/blog` IA, nav/list UI, metadata/JSON-LD, sitemap/robots, `llms.txt`, tests/docs |
| Next | Separate `/review`; preview-deploy check in `/admin`; do not publish until a human-approved article exists |
| Git | Feature branch from `dev`; PR into `dev` |
| Watchouts | Media files use local `media/` disk (Vercel needs persistent upload storage before relying on images in production). `create-article` skill is on `main`, not this `dev` slice — field notes live in `docs/blog-publish-fields.md`. No article was published. |
