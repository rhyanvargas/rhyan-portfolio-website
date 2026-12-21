import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/postcss'
import { cleanup, render, screen, within } from '@testing-library/react'
import postcss from 'postcss'
import { afterEach, expect, it, vi } from 'vitest'

import BlogPostPage from './page'

const { post, preview } = vi.hoisted(() => ({
  preview: { enabled: false },
  post: {
    title: 'Article',
    slug: 'article',
    tags: ['Tag'],
    meta: { image: null },
    publishedAt: '2026-12-01T12:00:00Z',
    content: {
      root: {
        children: [
          {
            type: 'paragraph',
            children: [{ type: 'text', text: 'Introduction' }],
          },
          {
            type: 'heading',
            tag: 'h2',
            children: [{ type: 'text', text: 'Details' }],
          },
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
        ] as Record<string, unknown>[],
      },
    },
  },
}))

const originalChildren = structuredClone(post.content.root.children)
afterEach(() => {
  cleanup()
  post.content.root.children = structuredClone(originalChildren)
  preview.enabled = false
})

vi.mock('next/headers', () => ({
  draftMode: () => ({ isEnabled: preview.enabled }),
}))
vi.mock('@/components/navigation', () => ({ Navigation: () => null }))
vi.mock('@/components/refresh-route-on-save', () => ({
  RefreshRouteOnSave: () => null,
}))
vi.mock('@/lib/posts', () => ({ getPostBySlug: () => post }))

function heading(tag: string, text: string) {
  return { type: 'heading', tag, children: [{ type: 'text', text }] }
}

it('restores rich text after Tailwind preflight without adding markers to tags', async () => {
  const from = resolve('app/(frontend)/globals.css')
  const { css } = await postcss([tailwindcss()]).process(
    readFileSync(from, 'utf8'),
    { from },
  )
  const page = await BlogPostPage({
    params: Promise.resolve({ slug: 'article' }),
  })
  render(
    <>
      <style>{css}</style>
      {page}
    </>,
  )

  const heading = getComputedStyle(screen.getByRole('heading', { level: 2 }))
  const body = getComputedStyle(screen.getByText('Introduction'))
  expect
    .soft(parseFloat(heading.fontSize))
    .toBeGreaterThan(parseFloat(body.fontSize))
  expect.soft(parseFloat(heading.marginTop)).toBeGreaterThan(0)
  expect.soft(parseFloat(body.fontSize)).toBeGreaterThanOrEqual(17)
  expect
    .soft(parseFloat(body.lineHeight) / parseFloat(body.fontSize))
    .toBeGreaterThanOrEqual(1.5)
  expect.soft(parseFloat(heading.scrollMarginTop)).toBeGreaterThan(64)
  const link = screen.getByRole('link', { name: 'Reference' })
  expect.soft(getComputedStyle(link).textDecorationLine).toBe('underline')
  expect
    .soft(parseFloat(getComputedStyle(link.parentElement!).marginTop))
    .toBeGreaterThan(0)
  expect(
    Array.from(document.querySelectorAll('.blog-prose ul, .blog-prose ol')).map(
      (list) => getComputedStyle(list).listStyleType,
    ),
  ).toEqual(['disc', 'decimal'])
})

it('gives each outline entry the same unique target as its rendered heading', async () => {
  post.content.root.children.push(
    heading('h2', 'Details'),
    heading('h3', 'Retry & review?'),
    heading('h2', 'Details 2'),
    heading('h2', 'Café / 日本語'),
    heading('h2', ''),
    {
      type: 'heading',
      tag: 'h2',
      children: [
        { type: 'text', text: 'Nested ', format: 1 },
        {
          type: 'link',
          fields: { url: 'https://example.com', linkType: 'custom' },
          children: [{ type: 'text', text: 'words' }],
        },
      ],
    },
  )
  const before = structuredClone(post.content)
  render(await BlogPostPage({ params: Promise.resolve({ slug: 'article' }) }))
  const outlines = screen.getAllByRole('navigation', { name: 'On this page' })
  expect(outlines.length).toBeGreaterThan(0)
  const firstOutline = outlines[0]
  const ids = [
    'section-details',
    'section-details-2',
    'section-retry-review',
    'section-details-2-2',
    'section-cafe-日本語',
    'section-nested-words',
  ]
  const links = within(firstOutline).getAllByRole('link')
  expect(
    links.map((link) =>
      decodeURIComponent(link.getAttribute('href')!.slice(1)),
    ),
  ).toEqual(ids)
  for (const [index, link] of links.entries()) {
    const target = document.getElementById(ids[index])
    expect(target).toHaveTextContent(link.textContent!)
    expect(target).toHaveAttribute('tabindex', '-1')
  }
  const renderedIds = Array.from(document.querySelectorAll('[id]')).map(
    (element) => element.id,
  )
  expect(new Set(renderedIds).size).toBe(renderedIds.length)
  expect(post.content).toEqual(before)
  expect(screen.getByRole('link', { name: 'Reference' })).toHaveAttribute(
    'href',
    'https://example.com',
  )
})

it('keeps only the title as H1 and does not manufacture an outline for a short legacy post', async () => {
  post.content.root.children = [
    heading('h1', 'Legacy section'),
    heading('h3', 'Subsection'),
  ]
  render(await BlogPostPage({ params: Promise.resolve({ slug: 'article' }) }))
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
  expect(
    screen.getByRole('heading', { level: 2, name: /Legacy section/ }),
  ).toBeVisible()
  expect(
    screen.queryByRole('navigation', { name: 'On this page' }),
  ).not.toBeInTheDocument()
})

it('preserves the draft notice without emitting public article structured data', async () => {
  preview.enabled = true
  render(await BlogPostPage({ params: Promise.resolve({ slug: 'article' }) }))
  expect(screen.getByText(/Draft preview/)).toBeVisible()
  expect(
    document.querySelector('script[type="application/ld+json"]'),
  ).toBeNull()
  expect(screen.getByText('Introduction')).toBeVisible()
})

it('renders a sanitized animated SVG embed and omits unsafe markup', async () => {
  post.content.root.children = [
    heading('h2', 'First'),
    {
      type: 'block',
      fields: {
        blockType: 'embed',
        title: 'Review flow',
        caption: 'Draft then review',
        html: `<svg viewBox="0 0 120 32" role="img" aria-label="Review flow"><text>Draft</text><animate attributeName="opacity" values="0.4;1" dur="1s" repeatCount="indefinite"></animate></svg><script>window.stolen = true</script><img src="x" onerror="window.stolen = true">`,
      },
    },
    heading('h2', 'Last'),
  ]
  render(await BlogPostPage({ params: Promise.resolve({ slug: 'article' }) }))
  expect(screen.getByRole('img', { name: 'Review flow' })).toBeVisible()
  expect(screen.getByText('Draft then review')).toBeVisible()
  expect(document.querySelector('script:not([type])')).toBeNull()
  expect(document.querySelector('[onerror]')).toBeNull()
  expect(document.body.innerHTML).not.toContain('stolen')
  expect(
    within(screen.getAllByRole('navigation', { name: 'On this page' })[0])
      .getAllByRole('link')
      .map((link) => link.textContent),
  ).toEqual(['First', 'Review flow', 'Last'])
})

it('renders structured blocks in stored order inside the reading column and outline', async () => {
  post.content.root.children = [
    heading('h2', 'First'),
    {
      type: 'block',
      fields: {
        blockType: 'chart',
        title: 'Adoption',
        caption: 'Review outcomes',
        points: [
          { label: 'Approved', value: 12 },
          { label: 'Waiting', value: 3 },
        ],
      },
    },
    {
      type: 'block',
      fields: {
        blockType: 'flow',
        title: 'Review path',
        steps: [
          { label: 'Draft', detail: 'Write the request' },
          { label: 'Approve', detail: 'Record the decision' },
        ],
      },
    },
    {
      type: 'block',
      fields: {
        blockType: 'timeline',
        title: 'Rollout',
        events: [{ when: 'March', label: 'Pilot', detail: 'One team' }],
      },
    },
    { type: 'block', fields: { blockType: 'quiz', title: 'Hidden quiz' } },
    heading('h2', 'Last'),
  ]
  render(await BlogPostPage({ params: Promise.resolve({ slug: 'article' }) }))
  const prose = document.querySelector('.blog-prose')
  expect(prose).not.toBeNull()
  const headings = within(prose as HTMLElement)
    .getAllByRole('heading')
    .map((heading) => heading.textContent)
  expect(headings).toEqual([
    'First#',
    'Adoption#',
    'Review path#',
    'Rollout#',
    'Last#',
  ])
  expect(screen.queryByText('Hidden quiz')).toBeNull()
  expect(screen.queryByText('unknown node')).toBeNull()
  const approved = screen.getByRole('meter', { name: 'Approved' })
  expect(approved).toHaveAttribute('aria-valuenow', '12')
  expect(approved).toHaveAttribute('aria-valuemax', '12')
  expect(screen.getByText('Review outcomes')).toBeVisible()
  expect(
    within(screen.getByRole('list', { name: 'Review path' }))
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['DraftWrite the request↓', 'ApproveRecord the decision'])
  expect(
    within(screen.getByRole('list', { name: 'Rollout' })).getByRole('time'),
  ).toHaveTextContent('March')
  expect(
    within(screen.getAllByRole('navigation', { name: 'On this page' })[0])
      .getAllByRole('link')
      .map((link) => link.textContent),
  ).toEqual(['First', 'Adoption', 'Review path', 'Rollout', 'Last'])
})

it('keeps a tagless heading and its following subsection together in the rendered outline', async () => {
  post.content.root.children = [
    heading('h2', 'First'),
    { type: 'heading', children: [{ type: 'text', text: 'Legacy section' }] },
    heading('h3', 'Legacy detail'),
    heading('h2', 'Last'),
  ]
  render(await BlogPostPage({ params: Promise.resolve({ slug: 'article' }) }))
  const links = within(
    screen.getAllByRole('navigation', { name: 'On this page' })[0],
  ).getAllByRole('link')
  expect(links.map((link) => link.textContent)).toEqual([
    'First',
    'Legacy section',
    'Legacy detail',
    'Last',
  ])
  expect(document.getElementById('section-legacy-section')?.tagName).toBe('H2')
  expect(
    document
      .getElementById('section-legacy-section')
      ?.compareDocumentPosition(
        document.getElementById('section-legacy-detail')!,
      ),
  ).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
})

it('renders malformed legacy heading tags as text headings, not arbitrary elements', async () => {
  post.content.root.children = [heading('iframe', 'Old heading')]
  render(await BlogPostPage({ params: Promise.resolve({ slug: 'article' }) }))
  expect(
    screen.getByRole('heading', { level: 2, name: /Old heading/ }),
  ).toBeVisible()
  expect(document.querySelector('iframe')).toBeNull()
})
