# Blog publish gaps — Living Spec

**Status:** Implemented on feature branch — `pnpm verify` green; awaiting preview check and separate `/review`. Do not publish an article from this slice.  
**Size:** Medium (brownfield; multi-route + schema + discovery)  
**Mode:** Requirements-First  
**Companions:** Project store `docs/blog-publish-readiness.md` (assessment), `docs/site-platform-plan.md` (target IA/CMS), `docs/blog-seo-aeo-sources.md` (**approved** sources), repo [`.cursor/docs/specs/payload-cms.md`](./payload-cms.md) (foundation — Now slice done)

> User-visible mirrors: Project store `docs/blog-publish-gaps-spec.md` and `docs/blog-publish-gaps-plan.md`.

## Sources (approved)

Binding shortlist from Project store `docs/blog-seo-aeo-sources.md` §1 — Rhyguy approved 2026-12-05 (America/Los_Angeles). Semrush / Firecrawl remain **supporting only** (no runtime Firecrawl dependency).

| # | Source | Locks |
|---|---|---|
| 1 | [Next.js `generateMetadata`](https://nextjs.org/docs/app/api-reference/functions/generate-metadata) + [Metadata / OG](https://nextjs.org/docs/app/getting-started/metadata-and-og-images) | Per-route title, description, OG/Twitter, canonical |
| 2 | [Next.js `sitemap`](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap) + [`robots`](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/robots) | `/sitemap.xml`, `/robots.txt` |
| 3 | [Payload SEO Plugin](https://payloadcms.com/docs/plugins/seo) | Official CMS `meta` group — **not** a hand-rolled `seo{…}` field group |
| 4 | [Payload Uploads](https://payloadcms.com/docs/upload/overview) | Media / featured + meta image + alt |
| 5 | [Payload Drafts](https://payloadcms.com/docs/versions/drafts) (+ [Preview](https://payloadcms.com/docs/admin/preview) for path retarget) | Drafts excluded from public metadata/sitemap; preview → `/blog` |
| 6 | [Payload + Next.js dynamic sitemap guide](https://payloadcms.com/posts/guides/how-to-build-an-seo-friendly-sitemap-in-payload--nextjs) | Local API → `sitemap.ts`; filter `_status: published` |
| 7 | [Google Search Central — Article / BlogPosting](https://developers.google.com/search/docs/appearance/structured-data/article) | **Primary** JSON-LD shape and recommended properties |
| 8 | [Google — Optimizing for generative AI features](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) | `/llms.txt` is **ignored for Google Search / generative AI visibility**; still required for other agents |
| 9 | [llms.txt proposal v2.1](https://llmstxt.org/) | **Primary** `/llms.txt` format (H1, blockquote summary, optional Base URL, H2 file lists) |
| 10 | Project store `docs/site-platform-plan.md` §4 | Canonical `/blog` · `/blog/[slug]` IA + nav discoverability |

**Resolved source Qs (Rhyguy):** (1) Google BlogPosting primary — yes; (2) `@payloadcms/plugin-seo` — yes; (3) keep `/llms.txt` for agents + document Google ignore — yes; (4) Firecrawl optional / no runtime dep — yes; (5) `/blog` IA from site-platform-plan — yes.

**Process source (content ops):** `create-article` skill — human approval + metadata discipline (not a technical SEO implementation skill). Do **not** use `portfolio-cms-schema` for Posts SEO.

## Outcome

Close the **public publish readiness gaps** so a human-approved article can ship on `www.rhyan.dev` with crawlable SEO, agent-readable discovery (`llms.txt`), enriched Posts fields (via Payload SEO Plugin + Media), and discoverable Blog IA — without expanding into inquiry, motion, on-site AI, or Projects/`/work` SEO (follow-on epic).

## Product framing

Authoring plumbing already works (Payload drafts, preview, published-only public reads on `/posts`). The public surface does **not** meet Phase 1 / non-negotiable SEO+AEO bar. This spec makes the **blog** publish-ready; it does not require seeding production copy (ops checklist).

## Assumptions

1. Human-reviewed public copy remains non-negotiable; CMS fields enable SEO/AEO but do not auto-publish AI text.
2. Payload collection slug stays `posts`; public URL IA is `/blog` (see **IA decision**).
3. `/work/[slug]` remains project IA; this work does **not** implement Projects SEO (see Future note).
4. “Start a conversation” CTA / inquiry questionnaire is **out of scope**.
5. Site identity strings for default metadata / `llms.txt` intro may come from existing `config/portfolio.ts` (or small constants) until SiteSettings ships.
6. Production may remain empty of published posts after code ships; launch still needs at least one human-approved post (ops, not a code REQ).
7. Polish items from readiness (typography plugin, exit-preview route, ISR vs `force-dynamic`) are **non-blocking** and out of this spec unless a REQ forces a minimal fix.
8. SEO field delivery is **`@payloadcms/plugin-seo`** (`meta.title` / `meta.description` / `meta.image`), not a custom `seo` group.

→ Correct these if wrong before `/implement-spec`.

## IA decision (locked)

**Canonical public IA = `/blog` + `/blog/[slug]`** per site-platform-plan §4.

- Nav label: **Blog** → `/blog`
- Permanent redirects: `/posts` → `/blog`, `/posts/[slug]` → `/blog/[slug]`
- Payload admin livePreview / preview `path` retarget to `/blog/...`
- Collection admin title may stay “Posts”

## Scope

### In scope

- Install/configure `@payloadcms/plugin-seo` on Posts (official `meta` group)
- Posts enrichment: `excerpt`, `publishedAt`, `tags`, `agentSummary`, `featuredImage` via **Media** (upload + required alt); plugin `meta` for title/description/image
- Per-post + blog-index Next.js `generateMetadata` (title, description, canonical, OG/Twitter) wired from `meta.*` + fallbacks
- `BlogPosting` JSON-LD on post detail per Google Search Central (primary)
- `sitemap.xml` + `robots.txt` including published blog URLs (Next conventions + Payload sitemap guide pattern)
- Root `/llms.txt` per llmstxt.org; document that Google Search ignores it for ranking/visibility
- Primary nav Blog link; route move `/posts` → `/blog` with redirects; preview path updates
- Tests for pure helpers (where clauses, metadata mappers, sitemap URL builders, public DTO mapping, llms body)

### Out of scope

- Inquiry questionnaire, “Start a conversation” CTA, persona landings
- Motion / theme overhaul / on-site AI
- Full SiteSettings / `llms-full.txt` / `/api/agent-context` productization
- Homepage cutover off `portfolioConfig`; **Projects/`/work/[slug]` SEO** (follow-on — see Future)
- Seeding or publishing production article copy
- Typography plugin, exit-preview UX, cache/revalidate hardening
- Social auto-post / newsletter
- Firecrawl (or any third-party crawl) as a runtime dependency
- Hand-rolled `seo{title,description,ogImage}` group duplicating the SEO plugin

### Future: Projects SEO (not this implement)

The same **`@payloadcms/plugin-seo`** registration pattern, Next `generateMetadata`, and sitemap entry helpers should later apply to **Projects** / public `/work/[slug]` **without installing a second SEO plugin**. This blog slice owns **Posts** only. Projects SEO is a **follow-on epic**, out of implement scope for this plan.

## Requirements

### REQ-001 — Canonical blog IA
**Sources:** site-platform-plan §4; Payload Preview (path retarget).

Unauthenticated visitors reach the published post index at `/blog` and a post at `/blog/[slug]`. Requests to `/posts` and `/posts/[slug]` permanently redirect to the matching `/blog` URLs. Primary nav includes a **Blog** item pointing at `/blog`.

### REQ-002 — Published-only reads preserved
**Sources:** Payload Drafts; Payload Preview.

Anonymous Local API / public helpers continue to expose only `_status: published` documents. Draft/preview behavior for authenticated preview sessions remains available on `/blog/[slug]` paths. Drafts never appear in public metadata, sitemap, or `llms.txt`.

### REQ-003 — Posts schema enrichment (+ SEO Plugin + Media)
**Sources:** [Payload SEO Plugin](https://payloadcms.com/docs/plugins/seo); [Payload Uploads](https://payloadcms.com/docs/upload/overview); Payload Drafts; create-article (process).

A Post document in admin supports, in addition to title/slug/content:

| Field | Behavior |
|-------|----------|
| `excerpt` | Short plain text; index cards + metadata fallback |
| `publishedAt` | Date; required to publish (or auto-set on first publish); public list sorts by this desc |
| `meta` (via `@payloadcms/plugin-seo`) | Official group: title, description, image (upload → Media) — **do not** hand-roll a parallel `seo` group |
| `tags` | Zero or more short topic labels (array of text **or** thin relation; no Technologies/Skills conflation) |
| `agentSummary` | Short plain text for agents / `llms.txt` |
| `featuredImage` | Optional upload → Media with **alt** required on the media doc |

Media collection exists and is usable from Posts / plugin image fields. Creating/editing these fields does not require a code change after schema + plugin ship.

### REQ-004 — Per-post SEO metadata
**Sources:** [Next.js `generateMetadata`](https://nextjs.org/docs/app/api-reference/functions/generate-metadata); [Metadata / OG](https://nextjs.org/docs/app/getting-started/metadata-and-og-images); Payload SEO Plugin `meta.*`.

`/blog/[slug]` for a published post sets unique document title and meta description from `meta.*` with fallbacks (`meta.title` → post title; `meta.description` → excerpt → title-based fallback string). Emits Open Graph + Twitter card fields. Sets canonical to the absolute `/blog/[slug]` URL. Blog index `/blog` has blog-specific title/description (not only root layout defaults). No Lexical→plaintext extractor in MVP.

### REQ-005 — BlogPosting JSON-LD
**Sources:** [Google Search Central — Article / BlogPosting](https://developers.google.com/search/docs/appearance/structured-data/article) (**primary**). Semrush schema articles are supporting/editorial only.

Published post detail includes a `BlogPosting` JSON-LD script with at least Google-recommended properties as applicable: `@type`, `headline`, `datePublished` (from `publishedAt`), `dateModified` (from `updatedAt` when available), `author` (Person: Rhyan Vargas), `mainEntityOfPage` / URL, and `image` when featured/`meta.image` exists.

### REQ-006 — Sitemap + robots
**Sources:** [Next.js sitemap](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap); [Next.js robots](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/robots); [Payload + Next.js dynamic sitemap guide](https://payloadcms.com/posts/guides/how-to-build-an-seo-friendly-sitemap-in-payload--nextjs) (tighten where to `_status: published`).

Site serves `sitemap.xml` listing `/`, `/blog`, each published `/blog/[slug]`, and other already-public primary routes that return 200 (do not invent `/about` pages for homepage anchors). Serves `robots.txt` that allows crawling and references the sitemap. Unpublished drafts never appear.

### REQ-007 — llms.txt (AEO MVP for agents)
**Sources:** [llms.txt v2.1](https://llmstxt.org/) (**format**); [Google AI optimization guide](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) (**scope** — Google ignores llms.txt for Search / generative AI visibility); project-context non-negotiable + site-platform-plan.

`GET /llms.txt` returns a document conforming to llmstxt.org (H1, blockquote summary, optional Base URL, H2 sections with file lists): identity, pointers to `/`, `/blog`, and work/about as real URLs or documented homepage anchors, plus published posts (title, URL, `agentSummary` when set). Empty post list still yields a valid identity + section map (not 404).

Plan/docs **must** state: `/llms.txt` is for **agent discovery**; it is **not** a Google ranking signal. Firecrawl may be referenced as optional audit/generation guidance only — **no** Firecrawl runtime dependency.

### REQ-008 — Public list UX uses enriched fields
`/blog` lists published posts with title, optional excerpt, `publishedAt` (human-readable), and links to `/blog/[slug]`. Empty state remains clear (“No published posts yet.” or equivalent).

### REQ-009 — Regression fence
Existing Payload admin CRUD for Posts still works. Homepage and portfolio filters remain driven by current sources (no drive-by Work cutover). `pnpm verify` stays green. Human-review publish process (`create-article` / checklist) is updated to mention plugin `meta` + excerpt/`publishedAt`/`agentSummary` — process docs only, no auto-publish.

### REQ-010 — Verify seams
Automated tests cover: published-only where helper; public DTO mapping for new fields + `meta`; metadata fallback helpers; sitemap URL set excludes drafts; llms body empty/non-empty; redirect map `/posts` → `/blog`. Manual or smoke: one draft preview URL on `/blog/[slug]` still works after path retarget.

## Analyze findings (post-source resync)

Cross-requirement pass — 2026-12-05 (updated after source approval):

1. **REQ-003 hand-roll vs plugin** — Prior draft used `seo{…}`; approved source Q#2 requires `@payloadcms/plugin-seo`.  
   **Fix:** REQs/plan use plugin `meta`; no duplicate hand-rolled group.

2. **REQ-007 vs Google** — Project requires `llms.txt`; Google ignores it for ranking.  
   **Fix:** REQ-007 keeps the file for agents and documents the Google scope explicitly (source #8).

3. **REQ-001 vs preview paths** — Live preview still hardcodes `/posts/...`.  
   **Fix:** T2 retargets preview + livePreview with Payload Preview docs.

4. **REQ-004 description fallback** — No Lexical plaintext in MVP.  
   **Fix:** `meta.description` → excerpt → title-based string.

5. **REQ-006 inventing routes** — Homepage uses hash anchors.  
   **Fix:** Sitemap only real 200 routes + `/blog` URLs.

6. **REQ-005 authority** — Semrush must not override Google property list.  
   **Fix:** Google is primary; Semrush supporting only.

7. **Projects SEO drift** — Plugin on Posts could imply Projects now.  
   **Fix:** Explicit Future note; out of scope for this implement.

→ Safe for plan approval. `/implement-spec` only after Rhyguy explicitly approves this resynced plan.

## Test seams

| Seam | Proves |
|------|--------|
| Pure helpers (`posts-public`, metadata/sitemap/llms mappers) + Vitest | REQ-002, REQ-003 mapping, REQ-004 fallbacks, REQ-006/007 |
| Next MetadataRoute / route handler tests where project patterns exist | REQ-006, REQ-007 |
| Manual `/admin` + draft preview on `/blog/[slug]` | REQ-001, REQ-002, REQ-010 |
| `pnpm verify` | REQ-009 |

## Success / launch gate

**Code-complete when:** REQs 001–010 satisfied on a preview deploy; redirects work; `llms.txt` / sitemap / robots return 200; one sample post in non-prod shows metadata + JSON-LD; SEO Plugin `meta` visible in admin.

**Public-publish-ready when (ops):** at least one human-approved article with excerpt, `publishedAt`, plugin `meta` fields, and optional `agentSummary` / images.

## Tracer gate

**N/A — architecture proven.** Public Posts via Payload Local API, draft/preview, and `(frontend)` routes already ship. Adding the official SEO plugin + discovery routes extends the same stack. Prefer thin verify: plugin + `/blog/[slug]` metadata/JSON-LD before sitemap/`llms.txt` expansion (plan T1→T4 then T5–T6).

## Open questions

1. ~~`/blog` vs `/posts`~~ → **Locked: `/blog`** (site-platform-plan §4).
2. ~~SEO field delivery~~ → **Locked: `@payloadcms/plugin-seo`**.
3. ~~JSON-LD primary~~ → **Locked: Google BlogPosting**.
4. ~~llms.txt vs Google~~ → **Locked: keep for agents; document Google ignore**.
5. ~~Firecrawl~~ → **Locked: optional / no runtime dep**.
6. Canonical absolute site URL — reuse `getServerURL()` / existing env (implementer confirms; not a product fork).
7. Nav label — **Blog** (default).

## Handoff

- **Next step:** Preview deploy + `/admin` field check; separate `/review`; ops publish only after a human-approved article.
- **Watchouts:** Local Media disk is not durable on Vercel; production image publish needs persistent upload storage.
