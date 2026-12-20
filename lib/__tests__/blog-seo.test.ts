import { describe, expect, it } from 'vitest'

import {
  buildBlogIndexMetadata,
  buildBlogPostingJsonLd,
  buildPostMetadata,
} from '@/lib/blog-seo'
import type { PublicPost } from '@/lib/posts-public'

const siteUrl = 'https://www.rhyan.dev'

function samplePost(overrides: Partial<PublicPost> = {}): PublicPost {
  return {
    id: 1,
    title: 'Hello Payload',
    slug: 'hello-payload',
    excerpt: 'Excerpt fallback',
    publishedAt: '2026-12-01T12:00:00.000Z',
    updatedAt: '2026-12-02T12:00:00.000Z',
    tags: ['payload'],
    featuredImage: {
      url: '/api/media/file/hero.png',
      alt: 'Hero',
    },
    meta: {
      title: 'Meta title',
      description: 'Meta description',
      image: {
        url: '/api/media/file/og.png',
        alt: 'OG image',
      },
    },
    content: { root: { type: 'root', children: [] } },
    ...overrides,
  }
}

describe('buildPostMetadata (REQ-004)', () => {
  it('prefers plugin meta title and description', () => {
    const metadata = buildPostMetadata(samplePost(), siteUrl)
    expect(metadata.title).toBe('Meta title')
    expect(metadata.description).toBe('Meta description')
    expect(metadata.alternates).toEqual({
      canonical: 'https://www.rhyan.dev/blog/hello-payload',
    })
    expect(metadata.openGraph).toMatchObject({
      title: 'Meta title',
      description: 'Meta description',
      url: 'https://www.rhyan.dev/blog/hello-payload',
      type: 'article',
    })
    expect(metadata.twitter).toMatchObject({
      card: 'summary_large_image',
      title: 'Meta title',
      description: 'Meta description',
    })
  })

  it('falls back from meta description to excerpt, then a title-based string', () => {
    expect(
      buildPostMetadata(
        samplePost({
          meta: { title: undefined, description: undefined, image: null },
        }),
        siteUrl,
      ).description,
    ).toBe('Excerpt fallback')

    expect(
      buildPostMetadata(
        samplePost({
          excerpt: undefined,
          meta: { title: undefined, description: undefined, image: null },
        }),
        siteUrl,
      ).description,
    ).toBe('Hello Payload — Rhyan Vargas')
  })

  it('falls back from meta title to the post title', () => {
    expect(
      buildPostMetadata(
        samplePost({
          meta: { description: 'Meta description', image: null },
        }),
        siteUrl,
      ).title,
    ).toBe('Hello Payload')
  })
})

describe('buildBlogIndexMetadata (REQ-004)', () => {
  it('sets a blog-specific title and description', () => {
    expect(buildBlogIndexMetadata(siteUrl)).toMatchObject({
      title: 'Blog',
      description: 'Writing from Payload.',
      alternates: { canonical: 'https://www.rhyan.dev/blog' },
    })
  })
})

describe('buildBlogPostingJsonLd (REQ-005)', () => {
  it('emits Google BlogPosting fields including dateModified when updatedAt exists', () => {
    expect(buildBlogPostingJsonLd(samplePost(), siteUrl)).toEqual({
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: 'Hello Payload',
      datePublished: '2026-12-01T12:00:00.000Z',
      dateModified: '2026-12-02T12:00:00.000Z',
      author: {
        '@type': 'Person',
        name: 'Rhyan Vargas',
        url: 'https://www.rhyan.dev',
      },
      mainEntityOfPage: 'https://www.rhyan.dev/blog/hello-payload',
      url: 'https://www.rhyan.dev/blog/hello-payload',
      image: ['https://www.rhyan.dev/api/media/file/hero.png'],
    })
  })

  it('omits dateModified when updatedAt is missing', () => {
    const jsonLd = buildBlogPostingJsonLd(
      samplePost({ updatedAt: undefined }),
      siteUrl,
    )
    expect(jsonLd).not.toHaveProperty('dateModified')
  })

  it('omits image when neither featured nor meta image exists', () => {
    const jsonLd = buildBlogPostingJsonLd(
      samplePost({
        featuredImage: null,
        meta: { title: 'Meta title', description: 'Meta description', image: null },
      }),
      siteUrl,
    )
    expect(jsonLd).not.toHaveProperty('image')
  })
})
