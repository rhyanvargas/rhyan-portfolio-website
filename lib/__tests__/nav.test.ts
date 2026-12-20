import { describe, expect, it } from 'vitest'

import { resolveNavTarget } from '@/lib/nav'

describe('resolveNavTarget (REQ-001)', () => {
  it('keeps homepage hash links as in-page scrolls', () => {
    expect(resolveNavTarget('#about', '/')).toEqual({
      kind: 'hash',
      href: '#about',
    })
  })

  it('sends homepage hash links to /#section from other routes', () => {
    expect(resolveNavTarget('#work', '/blog')).toEqual({
      kind: 'path',
      href: '/#work',
    })
  })

  it('treats /blog as a path navigation target', () => {
    expect(resolveNavTarget('/blog', '/')).toEqual({
      kind: 'path',
      href: '/blog',
    })
    expect(resolveNavTarget('/blog', '/blog/hello')).toEqual({
      kind: 'path',
      href: '/blog',
    })
  })
})
