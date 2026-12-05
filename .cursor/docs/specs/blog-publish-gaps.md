# Blog publish gaps — Living Spec

**Status:** Draft — awaiting SEO/AEO **source-report approval** + living-spec/plan approval before `/implement-spec`  
**Size:** Medium (brownfield; multi-route + schema + discovery)  
**Mode:** Requirements-First  
**Companions:** Project store `docs/blog-publish-readiness.md` (assessment), `docs/site-platform-plan.md` (target IA/CMS), repo [`.cursor/docs/specs/payload-cms.md`](./payload-cms.md) (foundation — Now slice done), Project store `docs/blog-seo-aeo-sources.md` (**sources — pending approval**)

> User-visible mirrors: Project store `docs/blog-publish-gaps-spec.md` and `docs/blog-publish-gaps-plan.md`.

## Sources (pending approval)

Rhyguy requested SEO/AEO source research (skills, Payload docs, Firecrawl, Semrush) before locking those into the plan. A sibling worker drafts Project store `docs/blog-seo-aeo-sources.md` for his approval.

- **Do not** treat Firecrawl, Semrush, or Payload SEO documentation as approved inputs until that report is accepted.
- **Do not** invent citations. This living spec’s SEO/AEO REQs are **provisional** and will be resynced after source approval.
- Gate: `/implement-spec` only after sources + this spec + `.cursor/plans/blog-publish-gaps.plan.md` are approved.

## Outcome

Close the **public publish readiness gaps** so a human-approved article can ship on `www.rhyan.dev` with crawlable SEO, agent-readable discovery (`llms.txt`), enriched Posts fields, and a discoverable Blog IA — without expanding into inquiry, motion, or on-site AI.

## Product framing

Authoring plumbing already works (Payload drafts, preview, published-only public reads on `/posts`). The public surface does **not** meet Phase 1 / non-negotiable SEO+AEO bar. This spec makes the blog **publish-ready**; it does not require seeding production copy (ops checklist).

## Assumptions

1. Human-reviewed public copy remains non-negotiable; CMS fields enable SEO/AEO but do not auto-publish AI text.
2. Payload collection slug stays `posts`; public URL IA is independent (see **IA decision**).
3. `/work/[slug]` remains the project IA; this work only changes blog routes/chrome.
4. “Start a conversation” CTA / inquiry questionnaire is **out of scope** (lives elsewhere).
5. Site identity strings for default metadata / `llms.txt` intro may come from existing `config/portfolio.ts` (or small constants) until a SiteSettings global ships — do not block this gap close on SiteSettings.
6. Production may remain empty of published posts after code ships; launch still needs at least one human-approved post (ops, not a code REQ).
7. Polish items from readiness (typography plugin, exit-preview route, ISR vs `force-dynamic`) are **non-blocking** and out of this spec unless a REQ below forces a minimal fix.

→ Correct these before `/implement-spec` if wrong.

## IA decision (resolves open Q)

| Option | Pros | Cons |
|--------|------|------|
| **A. Canonical `/blog` + `/blog/[slug]`** (recommended) | Matches site-platform-plan Phase 1; clearer visitor language; aligns SEO/AEO docs | Must move routes + update preview URLs + add redirects from `/posts` |
| B. Keep `/posts` canonical; alias `/blog` | Less churn on live preview paths | Diverges from locked platform IA; “Posts” is CMS jargon in chrome |

**Default (proceed unless Rhyguy overrides):** **Option A.**

- Public index: `/blog`
- Public detail: `/blog/[slug]`
- Nav label: **Blog** → `/blog`
- Permanent redirects: `/posts` → `/blog`, `/posts/[slug]` → `/blog/[slug]`
- Payload admin livePreview / preview `path` retarget to `/blog/...`
- Collection admin title may stay “Posts”

## Scope

### In scope

- Posts schema enrichment: `excerpt`, `publishedAt`, SEO group, `tags`, `agentSummary`, featured image via **Media** (upload + required alt)
- Per-post + blog-index `generateMetadata` (title, description, canonical, OG/Twitter)
- `BlogPosting` JSON-LD on post detail (and sensible WebSite/Person reuse only if already trivial — do not expand sitewide schema epic)
- `sitemap.xml` + `robots.txt` including published blog URLs
- Minimal root `llms.txt` listing identity + key section links + published posts (prefer `agentSummary` when present)
- Primary nav Blog link (and footer link if footer already lists primary routes)
- Route move `/posts` → `/blog` with redirects; preview path updates
- Tests for pure helpers (where clauses, metadata mappers, sitemap URL builders, public DTO mapping)

### Out of scope

- Inquiry questionnaire, “Start a conversation” CTA placement, persona landings
- Motion / theme overhaul / on-site AI assistant
- Full SiteSettings global / `llms-full.txt` / `/api/agent-context` productization
- Homepage cutover off `portfolioConfig`; Projects/Skills public Work IA changes
- Seeding or publishing production article copy
- Typography plugin, exit-preview UX, cache/revalidate hardening (defer unless blocking a REQ)
- Social auto-post / newsletter

## Requirements

### REQ-001 — Canonical blog IA
Unauthenticated visitors reach the published post index at `/blog` and a post at `/blog/[slug]`. Requests to `/posts` and `/posts/[slug]` permanently redirect to the matching `/blog` URLs. Primary nav includes a **Blog** item pointing at `/blog`.

### REQ-002 — Published-only reads preserved
Anonymous Local API / public helpers continue to expose only `_status: published` documents. Draft/preview behavior for authenticated preview sessions remains available on the new `/blog/[slug]` paths.

### REQ-003 — Posts schema enrichment
A Post document in admin supports, in addition to title/slug/content:

| Field | Behavior |
|-------|----------|
| `excerpt` | Short plain text; used on index cards and as metadata fallback |
| `publishedAt` | Date; required to publish (or auto-set on first publish); public list sorts by this desc |
| `seo` group | `title`, `description`, optional OG image (upload → Media) |
| `tags` | Zero or more short topic labels (array of text **or** relation — implementer picks the thinner option; no Technologies/Skills conflation) |
| `agentSummary` | Short plain text for agents / `llms.txt` |
| `featuredImage` | Optional upload → Media with **alt** required on the media doc |

Media collection exists and is usable from Posts uploads. Creating/editing these fields does not require a code change after schema ships.

### REQ-004 — Per-post SEO metadata
`/blog/[slug]` for a published post sets unique document title and meta description from `seo.*` with fallbacks (`seo.title` → post title; `seo.description` → excerpt → truncated plain text from content if needed). Emits Open Graph + Twitter card fields. Sets canonical to the absolute `/blog/[slug]` URL. Blog index `/blog` has blog-specific title/description (not only root layout defaults).

### REQ-005 — BlogPosting JSON-LD
Published post detail includes a `BlogPosting` JSON-LD script with at least: `@type`, `headline`, `datePublished` (from `publishedAt`), `author` (Person: Rhyan Vargas), `mainEntityOfPage` / URL, and `image` when featured/OG image exists.

### REQ-006 — Sitemap + robots
Site serves `sitemap.xml` (Next MetadataRoute or equivalent) listing `/`, `/blog`, each published `/blog/[slug]`, and other already-public primary routes that exist (`/about`/`#` homepage sections are not separate URLs — only real routes). Serves `robots.txt` that allows crawling and references the sitemap. Unpublished drafts never appear.

### REQ-007 — llms.txt (AEO MVP)
`GET /llms.txt` returns plain text (markdown-friendly) that identifies Rhyan, points to `/`, `/blog`, `/work` or homepage work anchor policy as documented in implementation notes, and lists published posts with title, URL, and `agentSummary` when set. Empty post list still yields a valid identity + section map document (not 404).

### REQ-008 — Public list UX uses enriched fields
`/blog` lists published posts with title, optional excerpt, `publishedAt` (human-readable), and links to `/blog/[slug]`. Empty state remains clear (“No published posts yet.” or equivalent).

### REQ-009 — Regression fence
Existing Payload admin CRUD for Posts still works. Homepage and portfolio filters remain driven by current sources (no drive-by Work cutover). `pnpm verify` stays green. Human-review publish process (create-article skill / checklist) is documented to mention new SEO/AEO fields — process docs only, no auto-publish.

### REQ-010 — Verify seams
Automated tests cover: published-only where helper; public DTO mapping for new fields; metadata fallback helpers; sitemap URL set excludes drafts; redirect map `/posts` → `/blog`. Manual or smoke: one draft preview URL on `/blog/[slug]` still works after path retarget.

## Analyze findings

Cross-requirement pass (Medium gate) — 2026-12-05:

1. **REQ-001 vs foundation preview paths** — Live preview and `preview()` currently hardcode `/posts/...`.  
   **Fix:** Same task that moves routes must update `collections/Posts.ts` preview URLs and any seed/docs links. Covered in plan T2/T3.

2. **REQ-003 vs REQ-007** — `llms.txt` wants `agentSummary`, but posts may omit it.  
   **Fix:** REQ-007 already allows omit; fallback = title + URL only. No conflict.

3. **REQ-003 Media vs YAGNI** — Featured/OG images need Media; readiness listed Media as needed for illustrated posts.  
   **Fix:** Media is in scope; do not add Pages/SiteSettings. Intentional.

4. **REQ-004 description fallback “truncated content”** — Ambiguous without a plain-text extractor for Lexical.  
   **Fix:** Prefer excerpt as required-for-publish **or** allow empty description only when excerpt is present. Spec tightening: **excerpt is required before a post may be considered publish-ready** (admin `required: false` OK for drafts; public metadata must use excerpt when `seo.description` empty). Do **not** require Lexical→plaintext in MVP; if both seo.description and excerpt are empty, use a fixed short fallback string derived from title (“Article by Rhyan Vargas: {title}”).

5. **REQ-006 “other primary routes”** — `/about`, `/work` as standalone routes may not exist yet (homepage anchors).  
   **Fix:** Sitemap includes only routes that return 200 today plus `/blog` URLs. Do not invent `/about` pages. Document in plan.

6. **REQ-001 nav vs homepage hash nav** — Current nav is `#about` / `#work` / `#contact` on the homepage. Blog is a real route.  
   **Fix:** Add Blog as absolute `/blog` (and ensure nav works from `/blog` pages — existing component already supports non-hash hrefs if configured). May need small nav behavior check when leaving hash-page context.

7. **Empty production content** — Not a code REQ; launch checklist only.  
   **Fix:** Listed under Success / launch gate; no REQ id.

→ Findings folded into REQs/plan; safe to `/plan-impl`. Remaining product override: Rhyguy may pick IA Option B (unlikely).

## Test seams

| Seam | Proves |
|------|--------|
| Pure helpers (`posts-public`, metadata/sitemap mappers) + Vitest | REQ-002, REQ-003 mapping, REQ-004 fallbacks, REQ-006 URL set |
| Next route handlers / MetadataRoute unit or shallow tests where project already patterns them | REQ-006, REQ-007 |
| Manual `/admin` + draft preview on `/blog/[slug]` | REQ-001, REQ-002, REQ-010 |
| `pnpm verify` | REQ-009 |

## Success / launch gate

**Code-complete when:** REQs 001–010 satisfied on a preview deploy; redirects work; `llms.txt` / sitemap / robots return 200; one sample post in non-prod shows metadata + JSON-LD.

**Public-publish-ready when (ops, outside implement):** at least one human-approved article filled with excerpt, `publishedAt`, SEO fields, and optional `agentSummary` / image — per preferences and content-ops checklist.

## Tracer gate

**N/A — architecture proven.** Public Posts via Payload Local API, draft/preview, and `(frontend)` routes already ship. This work extends the same stack (schema fields + metadata + discovery files + IA rename). No new system boundary.

Optional implementation ordering still prefers a **thin first verify**: schema + `/blog/[slug]` metadata/JSON-LD on one post **before** sitemap/`llms.txt` expansion (plan T1→T4 then T5–T6).

## Open questions

1. ~~`/blog` vs `/posts`~~ → **Default A: `/blog` canonical** (override before implement if desired).
2. Canonical absolute site URL for metadata/sitemap (`NEXT_PUBLIC_SERVER_URL` / Vercel URL) — confirm env already used by preview helpers; implementer reuses `getServerURL()` or documented equivalent.
3. Nav label spelling: **Blog** (default) vs “Writing” — default **Blog**.
4. **SEO/AEO sources** — pending approval of `docs/blog-seo-aeo-sources.md`; may change REQ detail for metadata/JSON-LD/`llms.txt`/schema after resync.

## Handoff

- **Next step:** Rhyguy approves source report → resync this spec + plan → then approval for `/implement-spec`
- **Do not implement** until sources, living spec, and plan are all approved.
