import type { Where } from 'payload'

export const publishedPostsWhere: Where = {
  _status: {
    equals: 'published',
  },
}

export function postBySlugWhere(slug: string, draft: boolean): Where {
  if (draft) {
    return {
      slug: {
        equals: slug,
      },
    }
  }

  return {
    and: [
      publishedPostsWhere,
      {
        slug: {
          equals: slug,
        },
      },
    ],
  }
}

export type PublicMedia = {
  url: string
  alt: string
  width?: number
  height?: number
}

export type PublicPostMeta = {
  title?: string
  description?: string
  image: PublicMedia | null
}

export type PublicPostSummary = {
  id: number | string
  title: string
  slug: string
  excerpt?: string
  publishedAt?: string
  updatedAt?: string
  tags: string[]
  agentSummary?: string
  featuredImage: PublicMedia | null
  meta: PublicPostMeta
}

export type PublicPost = PublicPostSummary & {
  content: unknown
}

type MediaDoc = {
  url?: string | null
  alt?: string | null
  width?: number | null
  height?: number | null
}

type PostDoc = {
  id: number | string
  title?: string | null
  slug?: string | null
  excerpt?: string | null
  publishedAt?: string | null
  updatedAt?: string | null
  tags?: (string | null)[] | null
  agentSummary?: string | null
  featuredImage?: number | MediaDoc | null
  meta?: {
    title?: string | null
    description?: string | null
    image?: number | MediaDoc | null
  } | null
  content?: unknown
}

export function toPublicMedia(
  value: number | MediaDoc | null | undefined,
): PublicMedia | null {
  if (!value || typeof value === 'number') return null
  if (!value.url || !value.alt) return null
  return {
    url: value.url,
    alt: value.alt,
    width: value.width ?? undefined,
    height: value.height ?? undefined,
  }
}

export function toPublicPostSummary(doc: PostDoc): PublicPostSummary | null {
  if (!doc.title || !doc.slug) return null
  return {
    id: doc.id,
    title: doc.title,
    slug: doc.slug,
    excerpt: doc.excerpt ?? undefined,
    publishedAt: doc.publishedAt ?? undefined,
    updatedAt: doc.updatedAt ?? undefined,
    tags: (doc.tags ?? []).filter((tag): tag is string => Boolean(tag)),
    agentSummary: doc.agentSummary ?? undefined,
    featuredImage: toPublicMedia(doc.featuredImage),
    meta: {
      title: doc.meta?.title ?? undefined,
      description: doc.meta?.description ?? undefined,
      image: toPublicMedia(doc.meta?.image),
    },
  }
}

export function toPublicPost(doc: PostDoc): PublicPost | null {
  const summary = toPublicPostSummary(doc)
  if (!summary || doc.content == null) return null
  return {
    ...summary,
    content: doc.content,
  }
}
