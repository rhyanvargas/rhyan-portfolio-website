import type { Block, Field } from 'payload'

const titleField = (): Field => ({
  name: 'title',
  type: 'text',
  required: true,
  admin: {
    description:
      'Shown as a section heading. Drag the block to reorder it with the prose.',
  },
})

export const articleBlocks: Block[] = [
  {
    slug: 'chart',
    labels: { singular: 'Chart', plural: 'Charts' },
    fields: [
      titleField(),
      {
        name: 'caption',
        type: 'textarea',
        admin: { description: 'Optional note under the chart.' },
      },
      {
        name: 'points',
        type: 'array',
        required: true,
        minRows: 1,
        labels: { singular: 'Value', plural: 'Values' },
        fields: [
          { name: 'label', type: 'text', required: true },
          { name: 'value', type: 'number', required: true, min: 0 },
        ],
      },
    ],
  },
  {
    slug: 'flow',
    labels: { singular: 'Flow', plural: 'Flows' },
    fields: [
      titleField(),
      {
        name: 'steps',
        type: 'array',
        required: true,
        minRows: 1,
        labels: { singular: 'Step', plural: 'Steps' },
        fields: [
          { name: 'label', type: 'text', required: true },
          { name: 'detail', type: 'textarea' },
        ],
      },
    ],
  },
  {
    slug: 'timeline',
    labels: { singular: 'Timeline', plural: 'Timelines' },
    fields: [
      titleField(),
      {
        name: 'events',
        type: 'array',
        required: true,
        minRows: 1,
        labels: { singular: 'Event', plural: 'Events' },
        fields: [
          {
            name: 'when',
            type: 'text',
            admin: { description: 'Date or phase label.' },
          },
          { name: 'label', type: 'text', required: true },
          { name: 'detail', type: 'textarea' },
        ],
      },
    ],
  },
  {
    slug: 'embed',
    labels: { singular: 'HTML embed', plural: 'HTML embeds' },
    fields: [
      titleField(),
      {
        name: 'html',
        type: 'textarea',
        required: true,
        maxLength: 20000,
        admin: {
          description:
            'SVG or HTML snippet. Scripts, event handlers, and unsafe links are removed when the article is rendered. Use SMIL or SVG attributes for animation.',
        },
      },
      {
        name: 'caption',
        type: 'textarea',
        admin: { description: 'Optional note under the embed.' },
      },
    ],
  },
]
