import { expect, it } from 'vitest'

import { readArticleBlock } from '../article-blocks'

const block = (blockType: string, fields: Record<string, unknown>) => ({
  type: 'block',
  fields: { blockType, ...fields },
})

it('keeps chart, flow, and timeline rows in stored order and drops rows that cannot be drawn', () => {
  expect(
    readArticleBlock(
      block('chart', {
        title: '  Adoption  ',
        caption: ' Share ',
        points: [
          { label: 'Approved', value: 12 },
          { label: ' ', value: 4 },
          { label: 'Rejected', value: -1 },
          { label: 'Waiting', value: '3' },
          { label: 'Broken', value: 'nope' },
          null,
        ],
      }),
    ),
  ).toEqual({
    type: 'chart',
    title: 'Adoption',
    caption: 'Share',
    points: [
      { label: 'Approved', value: 12 },
      { label: 'Waiting', value: 3 },
    ],
  })

  expect(
    readArticleBlock(
      block('flow', {
        title: 'Review',
        steps: [
          { label: 'Draft', detail: ' Write ' },
          { label: '', detail: 'Skipped' },
          { label: 'Approve', detail: '' },
        ],
      }),
    ),
  ).toEqual({
    type: 'flow',
    title: 'Review',
    steps: [
      { label: 'Draft', detail: 'Write' },
      { label: 'Approve', detail: '' },
    ],
  })

  expect(
    readArticleBlock(
      block('timeline', {
        title: 'Rollout',
        events: [
          { when: ' March ', label: 'Pilot', detail: 'One team' },
          { when: 'April', label: '', detail: 'Missing' },
        ],
      }),
    ),
  ).toEqual({
    type: 'timeline',
    title: 'Rollout',
    events: [{ when: 'March', label: 'Pilot', detail: 'One team' }],
  })
})

it('ignores unknown, empty, and non-block nodes', () => {
  expect(readArticleBlock(block('quiz', { title: 'Nope' }))).toBeNull()
  expect(
    readArticleBlock(block('chart', { title: ' ', points: [] })),
  ).toBeNull()
  expect(readArticleBlock({ type: 'paragraph' })).toBeNull()
  expect(readArticleBlock(null)).toBeNull()
})
