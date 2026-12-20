import type { MetadataRoute } from 'next'

import { buildSitemapEntries, publishedSitemapPosts } from '@/lib/blog-discovery'
import { getPayloadClient } from '@/lib/payload'
import { publishedPostsWhere } from '@/lib/posts-public'
import { getServerURL } from '@/lib/preview'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'posts',
    where: publishedPostsWhere,
    depth: 0,
    limit: 1000,
    overrideAccess: false,
  })

  const posts = publishedSitemapPosts(result.docs).map((doc) => ({
    slug: doc.slug,
    publishedAt: doc.publishedAt ?? undefined,
    updatedAt: doc.updatedAt,
    status: doc._status,
  }))

  return buildSitemapEntries({
    siteUrl: getServerURL(),
    posts,
  })
}
