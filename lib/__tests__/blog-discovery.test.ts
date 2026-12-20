import { describe, expect, it } from 'vitest'

import {
  buildRobots,
  buildSitemapEntries,
  publishedSitemapPosts,
} from '@/lib/blog-discovery'

const siteUrl = 'https://www.rhyan.dev'

describe('sitemap helpers (REQ-006)', () => {
  it('includes home, blog index, and published post URLs only', () => {
    const entries = buildSitemapEntries({
      siteUrl,
      posts: [
        {
          slug: 'hello-payload',
          publishedAt: '2026-12-01T00:00:00.000Z',
          updatedAt: '2026-12-02T00:00:00.000Z',
          status: 'published',
        },
        {
          slug: 'secret-draft',
          publishedAt: '2026-12-03T00:00:00.000Z',
          updatedAt: '2026-12-03T00:00:00.000Z',
          status: 'draft',
        },
      ],
    })

    expect(entries.map((entry) => entry.url)).toEqual([
      'https://www.rhyan.dev',
      'https://www.rhyan.dev/blog',
      'https://www.rhyan.dev/blog/hello-payload',
    ])
    expect(entries.map((entry) => entry.url)).not.toContain(
      'https://www.rhyan.dev/blog/secret-draft',
    )
  })

  it('filters draft documents out of the published sitemap post list', () => {
    expect(
      publishedSitemapPosts([
        { slug: 'live', _status: 'published' },
        { slug: 'hidden', _status: 'draft' },
        { slug: null, _status: 'published' },
      ]),
    ).toEqual([{ slug: 'live', _status: 'published' }])
  })
})

describe('robots helper (REQ-006)', () => {
  it('allows crawling and points at the sitemap', () => {
    expect(buildRobots(siteUrl)).toEqual({
      rules: {
        userAgent: '*',
        allow: '/',
      },
      sitemap: 'https://www.rhyan.dev/sitemap.xml',
    })
  })
})
