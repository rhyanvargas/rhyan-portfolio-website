import { describe, expect, it } from 'vitest'

import { blogRedirectPath } from '@/lib/blog-redirects'

describe('blogRedirectPath (REQ-001 / REQ-010)', () => {
  it('permanently maps the posts index to /blog', () => {
    expect(blogRedirectPath('/posts')).toBe('/blog')
  })

  it('permanently maps a posts slug to the matching /blog slug', () => {
    expect(blogRedirectPath('/posts/hello-payload')).toBe('/blog/hello-payload')
  })

  it('leaves unrelated paths unchanged', () => {
    expect(blogRedirectPath('/blog')).toBeNull()
    expect(blogRedirectPath('/projects/seed-project')).toBeNull()
    expect(blogRedirectPath('/posts/hello/extra')).toBeNull()
  })
})
