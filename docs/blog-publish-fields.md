# Blog publish fields (content ops)

Human-reviewed copy only. This note lists CMS fields; it does not publish or draft article prose.

## Public URLs

- Index: `/blog`
- Post: `/blog/[slug]`
- Legacy `/posts` and `/posts/[slug]` permanently redirect to the matching `/blog` URLs.
- Preview and live preview open `/blog/[slug]`.

## Posts fields to fill before a human-approved publish

| Field | Use |
|---|---|
| `excerpt` | Index cards and metadata fallback |
| `publishedAt` | Public date; auto-set on first publish when empty |
| `tags` | Short topic labels (not Technologies or Skills) |
| `agentSummary` | Short plain text for `/llms.txt` |
| `featuredImage` | Optional Media upload; Media `alt` is required |
| `meta.title` / `meta.description` / `meta.image` | Payload SEO Plugin group — do not add a parallel hand-rolled `seo` group |

Leave `_status` as draft until the author writes approval with a date.

## Discovery files

- `/sitemap.xml` lists `/`, `/blog`, and published `/blog/[slug]` URLs.
- `/robots.txt` allows crawling and points at the sitemap.
- `/llms.txt` is for agent discovery. Google Search ignores it for ranking and generative AI visibility.
