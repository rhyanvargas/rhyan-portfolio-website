import { absoluteUrl } from '@/lib/blog-seo'

export type SitemapPostInput = {
  slug: string
  publishedAt?: string
  updatedAt?: string
  status?: string | null
}

export function publishedSitemapPosts<
  T extends { slug?: string | null; _status?: string | null },
>(docs: T[]): Array<T & { slug: string }> {
  return docs.filter(
    (doc): doc is T & { slug: string } =>
      Boolean(doc.slug) && doc._status !== 'draft',
  )
}

export function buildSitemapEntries(input: {
  siteUrl: string
  posts: SitemapPostInput[]
}): { url: string; lastModified?: Date }[] {
  const published = input.posts.filter(
    (post) => post.slug && (post.status == null || post.status === 'published'),
  )

  return [
    { url: absoluteUrl(input.siteUrl, '/') },
    { url: absoluteUrl(input.siteUrl, '/blog') },
    ...published.map((post) => ({
      url: absoluteUrl(input.siteUrl, `/blog/${post.slug}`),
      lastModified: post.updatedAt
        ? new Date(post.updatedAt)
        : post.publishedAt
          ? new Date(post.publishedAt)
          : undefined,
    })),
  ]
}

export function buildRobots(siteUrl: string): {
  rules: { userAgent: string; allow: string }
  sitemap: string
} {
  return {
    rules: { userAgent: '*', allow: '/' },
    sitemap: absoluteUrl(siteUrl, '/sitemap.xml'),
  }
}
