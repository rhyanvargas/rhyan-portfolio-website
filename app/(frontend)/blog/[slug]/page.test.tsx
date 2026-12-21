import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/postcss'
import { render, screen } from '@testing-library/react'
import postcss from 'postcss'
import { expect, it, vi } from 'vitest'

import BlogPostPage from './page'

vi.mock('next/headers', () => ({ draftMode: () => ({ isEnabled: false }) }))
vi.mock('@/components/navigation', () => ({ Navigation: () => null }))
vi.mock('@/lib/posts', () => ({
  getPostBySlug: () => ({
    title: 'Article',
    slug: 'article',
    tags: ['Tag'],
    meta: {},
    content: {
      root: {
        children: [
          { type: 'paragraph', children: [{ type: 'text', text: 'Introduction' }] },
          { type: 'heading', tag: 'h2', children: [{ type: 'text', text: 'Details' }] },
          {
            type: 'paragraph',
            children: [
              {
                type: 'link',
                fields: { linkType: 'custom', url: 'https://example.com' },
                children: [{ type: 'text', text: 'Reference' }],
              },
            ],
          },
          { type: 'list', tag: 'ul', listType: 'bullet', children: [] },
          { type: 'list', tag: 'ol', listType: 'number', children: [] },
        ],
      },
    },
  }),
}))

it('restores rich text after Tailwind preflight without adding markers to tags', async () => {
  const from = resolve('app/(frontend)/globals.css')
  const { css } = await postcss([tailwindcss()]).process(readFileSync(from, 'utf8'), { from })
  const page = await BlogPostPage({ params: Promise.resolve({ slug: 'article' }) })
  render(
    <>
      <style>{css}</style>
      {page}
    </>,
  )

  const heading = getComputedStyle(screen.getByRole('heading', { level: 2 }))
  const body = getComputedStyle(screen.getByText('Introduction'))
  expect.soft(parseFloat(heading.fontSize)).toBeGreaterThan(parseFloat(body.fontSize))
  expect.soft(parseFloat(heading.marginTop)).toBeGreaterThan(0)
  const link = screen.getByRole('link', { name: 'Reference' })
  expect.soft(getComputedStyle(link).textDecorationLine).toBe('underline')
  expect.soft(parseFloat(getComputedStyle(link.parentElement!).marginTop)).toBeGreaterThan(0)
  expect(screen.getAllByRole('list').map((list) => getComputedStyle(list).listStyleType)).toEqual([
    'none',
    'disc',
    'decimal',
  ])
})
