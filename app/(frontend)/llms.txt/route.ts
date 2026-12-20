import { buildLlmsTxt, publishedSitemapPosts } from '@/lib/blog-discovery'
import { getPayloadClient } from '@/lib/payload'
import { publishedPostsWhere } from '@/lib/posts-public'
import { getServerURL } from '@/lib/preview'

export const dynamic = 'force-dynamic'

/**
 * Agent discovery file (llmstxt.org). Google Search ignores /llms.txt for
 * ranking and generative AI visibility; this route is not a Google ranking signal.
 */
export async function GET(): Promise<Response> {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'posts',
    where: publishedPostsWhere,
    sort: '-publishedAt',
    depth: 0,
    limit: 1000,
    overrideAccess: false,
  })

  const body = buildLlmsTxt({
    siteUrl: getServerURL(),
    posts: publishedSitemapPosts(result.docs).map((doc) => ({
      title: doc.title,
      slug: doc.slug,
      agentSummary: doc.agentSummary ?? undefined,
      status: doc._status,
    })),
  })

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  })
}
