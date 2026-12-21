import { expect, it } from 'vitest'

import { buildArticleOutline } from '../article-outline'

const heading = (tag: string, text: string) => ({
  type: 'heading',
  tag,
  children: [{ type: 'text', text }],
})

it('ignores malformed roots and non-heading text instead of manufacturing navigation', () => {
  for (const content of [
    null,
    {},
    { root: {} },
    {
      root: { children: [null, 1, { type: 'paragraph', text: 'Not a title' }] },
    },
  ]) {
    const result = buildArticleOutline(content)
    expect(result.sections).toEqual([])
    expect(result.headings.size).toBe(0)
  }
})

it('groups only top-level subsections, ignoring quoted headings and orphan H3s in the outline', () => {
  const orphan = heading('h3', 'Orphan')
  const top = heading('h2', 'Chapter')
  const content = {
    root: {
      children: [
        orphan,
        top,
        { type: 'quote', children: [heading('h2', 'A quotation')] },
        heading('h4', 'Small detail'),
        heading('h3', 'Subsection'),
        heading('h2', 'Next'),
      ],
    },
  }
  const result = buildArticleOutline(content)
  expect(result.sections).toEqual([
    {
      id: 'section-chapter',
      text: 'Chapter',
      level: 2,
      children: [{ id: 'section-subsection', text: 'Subsection', level: 3 }],
    },
    { id: 'section-next', text: 'Next', level: 2, children: [] },
  ])
  expect(result.headings.get(orphan)?.id).toBe('section-orphan')
})

it('allocates collision-safe fallback IDs and preserves words separated by line breaks', () => {
  const content = {
    root: {
      children: [
        heading('h2', '?!'),
        heading('h2', 'Heading'),
        heading('h2', 'Heading 2'),
        {
          type: 'heading',
          tag: 'h2',
          children: [
            { type: 'text', text: 'First' },
            { type: 'linebreak' },
            { type: 'text', text: 'second' },
          ],
        },
      ],
    },
  }
  expect(buildArticleOutline(content).sections.map(({ id }) => id)).toEqual([
    'section-heading',
    'section-heading-2',
    'section-heading-2-2',
    'section-first-second',
  ])
})
