import { describe, expect, it } from 'vitest'

import { buildLlmsTxt } from '@/lib/blog-discovery'

const siteUrl = 'https://www.rhyan.dev'

describe('buildLlmsTxt (REQ-007)', () => {
  it('returns a valid llmstxt.org body when there are no published posts', () => {
    const body = buildLlmsTxt({ siteUrl, posts: [] })

    expect(body.startsWith('# Rhyan Vargas\n')).toBe(true)
    expect(body).toContain(
      '> AI Engineer who loves bringing ideas to life using well-architected systems and tools.',
    )
    expect(body).toContain('Base URL: https://www.rhyan.dev/')
    expect(body).toContain('## Site')
    expect(body).toContain('- [Home](https://www.rhyan.dev/)')
    expect(body).toContain('- [Blog](https://www.rhyan.dev/blog)')
    expect(body).toContain('- [Work](https://www.rhyan.dev/#work)')
    expect(body).toContain('- [About](https://www.rhyan.dev/#about)')
    expect(body).toContain('## Posts')
    expect(body).toContain('No published posts yet.')
    expect(body).not.toContain('/blog/secret-draft')
  })

  it('lists published posts with agentSummary notes when set', () => {
    const body = buildLlmsTxt({
      siteUrl,
      posts: [
        {
          title: 'Hello Payload',
          slug: 'hello-payload',
          agentSummary: 'How the CMS publish path works.',
          status: 'published',
        },
        {
          title: 'Draft leak',
          slug: 'secret-draft',
          agentSummary: 'Should not appear',
          status: 'draft',
        },
      ],
    })

    expect(body).toContain(
      '- [Hello Payload](https://www.rhyan.dev/blog/hello-payload): How the CMS publish path works.',
    )
    expect(body).not.toContain('Draft leak')
    expect(body).not.toContain('secret-draft')
  })
})
