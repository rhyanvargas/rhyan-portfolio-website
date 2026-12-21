import { sanitizeArticleHtml } from '@/lib/sanitize-article-html'

const blockTypes = ['chart', 'flow', 'timeline', 'embed'] as const

export type ArticleBlockType = (typeof blockTypes)[number]

export type ChartPoint = {
  label: string
  value: number
}

export type FlowStep = {
  label: string
  detail: string
}

export type TimelineEvent = {
  when: string
  label: string
  detail: string
}

export type ArticleBlock =
  | {
      type: 'chart'
      title: string
      caption: string
      points: ChartPoint[]
    }
  | {
      type: 'flow'
      title: string
      steps: FlowStep[]
    }
  | {
      type: 'timeline'
      title: string
      events: TimelineEvent[]
    }
  | {
      type: 'embed'
      title: string
      caption: string
      html: string
    }

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : ''
}

function markup(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function rows(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value) ? value.filter(isRecord) : []
}

function quantity(value: unknown): number | null {
  const number =
    typeof value === 'number'
      ? value
      : typeof value === 'string' && value.trim() !== ''
        ? Number(value)
        : Number.NaN
  return Number.isFinite(number) && number >= 0 ? number : null
}

function isBlockType(value: unknown): value is ArticleBlockType {
  return blockTypes.some((type) => type === value)
}

/** Read one stored Lexical block without changing the saved document. */
export function readArticleBlock(node: unknown): ArticleBlock | null {
  if (!isRecord(node) || node.type !== 'block' || !isRecord(node.fields))
    return null
  const { fields } = node
  if (!isBlockType(fields.blockType)) return null
  const title = text(fields.title)

  switch (fields.blockType) {
    case 'chart': {
      const points = rows(fields.points).flatMap((row) => {
        const label = text(row.label)
        const value = quantity(row.value)
        return label && value !== null ? [{ label, value }] : []
      })
      if (!title && points.length === 0) return null
      return { type: 'chart', title, caption: text(fields.caption), points }
    }
    case 'flow': {
      const steps = rows(fields.steps).flatMap((row) => {
        const label = text(row.label)
        return label ? [{ label, detail: text(row.detail) }] : []
      })
      if (!title && steps.length === 0) return null
      return { type: 'flow', title, steps }
    }
    case 'timeline': {
      const events = rows(fields.events).flatMap((row) => {
        const label = text(row.label)
        return label
          ? [{ when: text(row.when), label, detail: text(row.detail) }]
          : []
      })
      if (!title && events.length === 0) return null
      return { type: 'timeline', title, events }
    }
    case 'embed': {
      const html = sanitizeArticleHtml(markup(fields.html))
      if (!html) return null
      return { type: 'embed', title, caption: text(fields.caption), html }
    }
    default: {
      const unknown: never = fields.blockType
      return unknown
    }
  }
}
