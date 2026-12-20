import { describe, expect, it } from 'vitest'

import {
  publishedPostsWhere,
  toPublicPost,
  toPublicPostSummary,
} from '@/lib/posts-public'

describe('posts Local API helpers (REQ-002 / REQ-003)', () => {
  it('scopes public reads to published documents', () => {
    expect(publishedPostsWhere).toEqual({
      _status: {
        equals: 'published',
      },
    })
  })

  it('maps a Payload post document to a public summary', () => {
    expect(
      toPublicPostSummary({
        id: 1,
        title: 'Hello',
        slug: 'hello',
        excerpt: 'Short summary',
        publishedAt: '2026-12-01T00:00:00.000Z',
        updatedAt: '2026-11-14T00:00:00.000Z',
        tags: ['payload', 'next'],
        agentSummary: 'Agent summary',
        featuredImage: {
          url: '/api/media/file/hero.png',
          alt: 'Hero diagram',
          width: 1200,
          height: 630,
        },
        meta: {
          title: 'Hello meta',
          description: 'Meta description',
          image: {
            url: '/api/media/file/og.png',
            alt: 'Open Graph image',
          },
        },
      }),
    ).toEqual({
      id: 1,
      title: 'Hello',
      slug: 'hello',
      excerpt: 'Short summary',
      publishedAt: '2026-12-01T00:00:00.000Z',
      updatedAt: '2026-11-14T00:00:00.000Z',
      tags: ['payload', 'next'],
      agentSummary: 'Agent summary',
      featuredImage: {
        url: '/api/media/file/hero.png',
        alt: 'Hero diagram',
        width: 1200,
        height: 630,
      },
      meta: {
        title: 'Hello meta',
        description: 'Meta description',
        image: {
          url: '/api/media/file/og.png',
          alt: 'Open Graph image',
        },
      },
    })
  })

  it('drops incomplete documents instead of rendering broken cards', () => {
    expect(toPublicPostSummary({ id: 2, title: 'Missing slug', slug: null })).toBeNull()
    expect(toPublicPostSummary({ id: 3, title: null, slug: 'no-title' })).toBeNull()
  })

  it('maps a full public post including content', () => {
    expect(
      toPublicPost({
        id: 1,
        title: 'Hello',
        slug: 'hello',
        content: { root: { type: 'root', children: [] } },
      }),
    ).toEqual({
      id: 1,
      title: 'Hello',
      slug: 'hello',
      excerpt: undefined,
      publishedAt: undefined,
      updatedAt: undefined,
      tags: [],
      agentSummary: undefined,
      featuredImage: null,
      meta: {
        title: undefined,
        description: undefined,
        image: null,
      },
      content: { root: { type: 'root', children: [] } },
    })
  })
})
