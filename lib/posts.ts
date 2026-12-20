import { getPayloadClient } from '@/lib/payload'
import {
  postBySlugWhere,
  publishedPostsWhere,
  toPublicPost,
  toPublicPostSummary,
  type PublicPost,
  type PublicPostSummary,
} from '@/lib/posts-public'

export {
  postBySlugWhere,
  publishedPostsWhere,
  toPublicPost,
  toPublicPostSummary,
  type PublicPost,
  type PublicPostSummary,
} from '@/lib/posts-public'

export async function getPublishedPosts(): Promise<PublicPostSummary[]> {
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'posts',
    where: publishedPostsWhere,
    sort: '-publishedAt',
    depth: 1,
    limit: 100,
    overrideAccess: false,
  })

  return result.docs
    .map((doc) => toPublicPostSummary(doc))
    .filter((doc): doc is PublicPostSummary => doc !== null)
}

export async function getPostBySlug(
  slug: string,
  options: { draft?: boolean } = {},
): Promise<PublicPost | null> {
  const draft = Boolean(options.draft)
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'posts',
    where: postBySlugWhere(slug, draft),
    depth: 1,
    limit: 1,
    draft,
    overrideAccess: false,
  })

  const doc = result.docs[0]
  if (!doc) return null
  return toPublicPost(doc)
}

/** @deprecated Prefer getPostBySlug(slug, { draft: false }) */
export async function getPublishedPostBySlug(slug: string): Promise<PublicPost | null> {
  return getPostBySlug(slug, { draft: false })
}
