import { portfolioConfig } from '@/config/portfolio'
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

export function buildLlmsTxt(input: {
  siteUrl: string
  posts: Array<{
    title: string
    slug: string
    agentSummary?: string
    status?: string | null
  }>
}): string {
  const published = input.posts.filter(
    (post) => post.slug && post.title && post.status !== 'draft',
  )
  const home = absoluteUrl(input.siteUrl, '/')
  const lines = [
    `# ${portfolioConfig.personal.firstName} ${portfolioConfig.personal.lastName}`,
    '',
    `> ${portfolioConfig.personal.tagline}`,
    '',
    `Base URL: ${home}/`,
    '',
    '## Site',
    '',
    `- [Home](${home}/)`,
    `- [Blog](${absoluteUrl(input.siteUrl, '/blog')})`,
    `- [Work](${home}/#work)`,
    `- [About](${home}/#about)`,
    '',
    '## Posts',
    '',
  ]

  if (published.length === 0) {
    lines.push('No published posts yet.')
  } else {
    for (const post of published) {
      const href = absoluteUrl(input.siteUrl, `/blog/${post.slug}`)
      const note = post.agentSummary?.trim()
      lines.push(note ? `- [${post.title}](${href}): ${note}` : `- [${post.title}](${href})`)
    }
  }

  lines.push('')
  return lines.join('\n')
}
