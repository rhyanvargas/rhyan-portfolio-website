---
name: Blog publish gaps
overview: "Close SEO/AEO/schema/IA gaps so Payload posts can be publicly published on /blog with metadata, JSON-LD, sitemap/robots, and llms.txt — without inquiry, motion, or AI scope."
todos:
  - id: T1
    content: "REQ-003 — Media collection + Posts fields (excerpt, publishedAt, seo, tags, agentSummary, featuredImage)"
    status: pending
  - id: T2
    content: "REQ-001/002/010 — Move public routes to /blog; redirects from /posts; retarget preview URLs"
    status: pending
  - id: T3
    content: "REQ-001/008 — Nav Blog link + list/detail UI using excerpt and publishedAt"
    status: pending
  - id: T4
    content: "REQ-004/005 — generateMetadata + BlogPosting JSON-LD helpers and wire on /blog pages"
    status: pending
  - id: T5
    content: "REQ-006 — sitemap.xml + robots.txt for published blog URLs only"
    status: pending
  - id: T6
    content: "REQ-007 — /llms.txt from identity + published posts (agentSummary when set)"
    status: pending
  - id: T7
    content: "REQ-009/010 — Vitest for mappers/where/sitemap/redirects; docs touch for new fields; pnpm verify"
    status: pending
  - id: T8
    content: "VERIFY/REVIEW — refute-minded check vs living spec; no implement claim without verify"
    status: pending
isProject: false
---

# Blog publish gaps — Implementation Plan

> **For agentic workers:** Do **not** start until Rhyguy approves (1) the SEO/AEO **source report**, (2) the living spec, and (3) this plan. Then use `/implement-spec`. Prefer task-by-task commits on a `cursor/*` or `feat/*` branch cut from **`dev`**.

**Goal:** Make the CMS blog publicly publish-ready (SEO, AEO, enriched Posts, `/blog` IA).

**Architecture:** Extend the existing Payload-embedded Next app. Keep collection slug `posts`. Public IA moves to `/blog`. Discovery artifacts (`sitemap`, `robots`, `llms.txt`) are App Router route handlers / MetadataRoutes reading the same Local API helpers as the UI.

**Tech Stack:** Next 15 App Router, Payload 3, Lexical rich text, Vitest, Tailwind/shadcn (existing).

**Spec:** [`.cursor/docs/specs/blog-publish-gaps.md`](../docs/specs/blog-publish-gaps.md)

**User-visible plan mirror:** Project store `docs/blog-publish-gaps-plan.md`

## Sources (pending approval)

**Status:** Not locked. Rhyguy asked for SEO/AEO source research (skills, Payload docs, Firecrawl, Semrush) **before** those inputs are locked into this plan.

| Item | State |
|------|--------|
| Source report (draft by sibling worker) | Project store `docs/blog-seo-aeo-sources.md` — **awaiting Rhyguy approval** |
| Citations in this plan / living spec | **None claimed as approved** from Firecrawl, Semrush, or Payload SEO docs |
| Plan sync after approval | Re-run plan/spec update: fold approved sources into REQs/tasks; replace this section with an approved sources list + links |

Do **not** invent Semrush/Firecrawl/Payload SEO citations here. Do **not** treat readiness assessment or site-platform-plan alone as substitute research approval. SEO/AEO REQs (metadata, JSON-LD, sitemap/robots, `llms.txt`, schema fields) remain provisional until the source report is approved and this plan is resynced.

## Global Constraints

- Base PRs on **`dev`** (feat→dev→main); cut branch from `dev`
- Human-reviewed copy only; no auto-publish pipelines
- Do not implement inquiry CTA, motion, or on-site AI
- Do not cut homepage off `portfolioConfig` or conflate post `tags` with Technologies/Skills
- Prefer absolute site URL via existing `getServerURL()` / env pattern
- Sitemap lists only real 200 routes (no fake `/about` page entries)
- Excerpt required for publish-ready metadata fallbacks; no Lexical plaintext extractor in MVP
- Architecture tracer: **N/A — proven** (see spec); still ship T1→T4 before T5–T6

## Review Focus

1. Draft posts leaking into sitemap, `llms.txt`, or anonymous metadata
2. Preview/livePreview still pointing at `/posts` after IA move
3. Missing Media `alt` allowing empty accessible featured images
4. Nav hash links breaking when Blog is added as a path route
5. Absolute URL wrong host in OG/canonical/sitemap on preview vs prod

## Requirements → tasks

| Requirement | Tasks |
|-------------|-------|
| REQ-001 Canonical `/blog` IA + nav | T2, T3 |
| REQ-002 Published-only + preview | T2, T7 |
| REQ-003 Schema + Media | T1 |
| REQ-004 Metadata | T4 |
| REQ-005 JSON-LD | T4 |
| REQ-006 Sitemap + robots | T5 |
| REQ-007 llms.txt | T6 |
| REQ-008 List UX | T3 |
| REQ-009 Regression / docs | T7 |
| REQ-010 Verify seams | T7, T8 |

## File map (expected)

| Path | Responsibility |
|----------------------|
| `collections/Media.ts` (create) | Upload collection with required `alt` |
| `collections/Posts.ts` | New fields; preview URLs → `/blog/...`; register Media if needed |
| `payload.config.ts` | Register Media |
| `lib/posts-public.ts` / `lib/posts.ts` | DTO mapping: excerpt, publishedAt, seo, tags, images, agentSummary; sort `-publishedAt` |
| `lib/blog-seo.ts` or similar (create) | Metadata fallbacks + JSON-LD builder (pure) |
| `lib/blog-discovery.ts` or similar (create) | Sitemap entries + llms.txt body builder (pure) |
| `app/(frontend)/blog/page.tsx` (create) | Index |
| `app/(frontend)/blog/[slug]/page.tsx` (create) | Detail + metadata + JSON-LD |
| `app/(frontend)/posts/**` | Replace with redirects **or** delete + `next.config` redirects |
| `app/(frontend)/sitemap.ts` / `robots.ts` | Discovery |
| `app/(frontend)/llms.txt/route.ts` (or `llms.txt/route.ts`) | AEO text |
| `config/portfolio.ts` | Add Blog nav item |
| `components/navigation.tsx` | Only if path-nav behavior needs a fix for non-hash items from inner pages |
| `lib/__tests__/*` | Mapper / SEO / discovery / redirect tests |
| create-article / content-ops doc touch | Mention new fields (REQ-009) |

---

### T1 — Media + Posts schema enrichment (REQ-003)

**Files:** create `collections/Media.ts`; modify `collections/Posts.ts`, `payload.config.ts`; regenerate `payload-types` per project norm.

**Interfaces:**
- Produces: Post fields `excerpt`, `publishedAt`, `seo{title,description,ogImage}`, `tags`, `agentSummary`, `featuredImage`; Media with `alt: string` required.

- [ ] Add Media collection (alt required); register in payload config
- [ ] Add Posts fields per spec table; keep drafts/versions/schedulePublish
- [ ] Ensure admin default columns include `publishedAt` / `_status`
- [ ] Commit: `feat(cms): enrich Posts schema and add Media`

**Verify:** Admin can open Posts and see new fields; `pnpm typecheck` aware of types (or follow existing generate step).

---

### T2 — `/blog` routes, redirects, preview retarget (REQ-001, REQ-002, REQ-010)

**Files:** create `app/(frontend)/blog/**`; modify or replace `app/(frontend)/posts/**`; `collections/Posts.ts` preview/livePreview; possibly `next.config.ts` redirects; `app/(frontend)/next/preview/route.ts` if path-sensitive.

**Interfaces:**
- Consumes: existing `getPostBySlug` / `getPublishedPosts`
- Produces: public URLs under `/blog`; 308/301 from `/posts`

- [ ] Implement `/blog` and `/blog/[slug]` using existing data helpers (update helpers if DTO widened)
- [ ] Add permanent redirects `/posts` → `/blog`, `/posts/[slug]` → `/blog/[slug]`
- [ ] Point livePreview + preview `path` to `/blog/${slug}`
- [ ] Commit: `feat(blog): canonical /blog routes with /posts redirects`

**Verify:** Manual or test — `/posts/hello` redirects; draft preview path uses `/blog/...`.

---

### T3 — Nav + list/detail presentation (REQ-001, REQ-008)

**Files:** `config/portfolio.ts`; blog pages; navigation if needed.

- [ ] Add `{ name: "Blog", href: "/blog" }` to primary nav
- [ ] Index shows title, excerpt, publishedAt; detail shows date + tags if present; featured image optional
- [ ] Confirm nav works from homepage and from `/blog` (hash vs path)
- [ ] Commit: `feat(blog): nav link and enriched list/detail UI`

---

### T4 — Metadata + JSON-LD (REQ-004, REQ-005)

**Files:** create pure helper module; wire `generateMetadata` on blog pages; JSON-LD script on detail.

**Interfaces:**
- Produces: `buildPostMetadata(post, siteUrl)`, `buildBlogPostingJsonLd(post, siteUrl)`

- [ ] Write failing Vitest for fallbacks (seo → excerpt → title-based description)
- [ ] Implement helpers; wire into `/blog` and `/blog/[slug]`
- [ ] Emit BlogPosting JSON-LD on detail
- [ ] Commit: `feat(blog): per-post metadata and BlogPosting JSON-LD`

---

### T5 — Sitemap + robots (REQ-006)

**Files:** `app/(frontend)/sitemap.ts`, `app/(frontend)/robots.ts`; discovery helper.

- [ ] Tests: draft slugs excluded; `/blog` + published slugs included
- [ ] Implement sitemap + robots referencing sitemap URL
- [ ] Commit: `feat(seo): sitemap and robots for blog`

---

### T6 — llms.txt (REQ-007)

**Files:** route handler + discovery helper.

- [ ] Tests: empty posts → still 200 body with identity; with posts → includes summaries when set
- [ ] Implement `GET /llms.txt`
- [ ] Commit: `feat(aeo): add llms.txt for blog discovery`

---

### T7 — Tests, docs, verify (REQ-009, REQ-010)

- [ ] Complete Vitest coverage listed in spec test seams
- [ ] Touch create-article / content-ops notes for new SEO/AEO fields (human checklist)
- [ ] Run `pnpm verify`
- [ ] Commit: `test(blog): cover publish-gap helpers and verify`

---

### T8 — Separate review pass (VERIFY)

- [ ] Refute against each REQ; check Review Focus items
- [ ] Confirm no inquiry/motion/AI scope creep
- [ ] Hand off for Rhyguy preview check before prod publish ops

## Handoff / Progress

| Field | Value |
|-------|-------|
| Phase | Plan drafted — **awaiting source-report + plan approval** |
| Next REQ | After sources approved → resync plan/spec → then T1 |
| Git | Branch `cursor/blog-publish-gaps-1478` / PR #80 (docs-only); implement only after clear |
| Blockers | (1) Rhyguy approval of `docs/blog-seo-aeo-sources.md`; (2) IA default `/blog`; (3) living spec + this plan |
