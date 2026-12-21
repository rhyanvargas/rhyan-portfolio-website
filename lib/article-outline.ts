import { readArticleBlock } from '@/lib/article-blocks'

export type ArticleHeading = {
  id: string
  text: string
  level: 2 | 3
}

export type ArticleSection = ArticleHeading & {
  children: ArticleHeading[]
}

const subordinateTags = ['h3', 'h4', 'h5', 'h6'] as const

export type RenderedHeadingTag = 'h2' | (typeof subordinateTags)[number]

/** The page title is the only H1. Missing or unknown tags render as H2. */
export function renderedHeadingTag(tag: unknown): RenderedHeadingTag {
  return subordinateTags.includes(tag as (typeof subordinateTags)[number])
    ? (tag as RenderedHeadingTag)
    : 'h2'
}

export function outlineLevel(tag: unknown): 2 | 3 | null {
  const rendered = renderedHeadingTag(tag)
  if (rendered === 'h2') return 2
  if (rendered === 'h3') return 3
  return null
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function nodeText(node: unknown): string {
  if (!isRecord(node)) return ''
  if (typeof node.text === 'string') return node.text
  if (node.type === 'linebreak' || node.type === 'tab') return ' '
  return Array.isArray(node.children)
    ? node.children.map(nodeText).join('')
    : ''
}

/**
 * Index the original nodes so the renderer and outline share IDs without
 * changing saved content. Only top-level headings define article sections;
 * headings inside quotes, lists or embedded blocks aren't outline entries.
 */
export function buildArticleOutline(content: unknown) {
  const headings = new Map<object, ArticleHeading>()
  const sections: ArticleSection[] = []
  const usedIds = new Set<string>()
  const root = isRecord(content) && isRecord(content.root) ? content.root : null
  const nodes = root && Array.isArray(root.children) ? root.children : []
  let section: ArticleSection | undefined

  for (const node of nodes) {
    if (!isRecord(node)) continue
    const block = node.type === 'block' ? readArticleBlock(node) : null
    const level = block?.title
      ? 2
      : node.type === 'heading'
        ? outlineLevel(node.tag)
        : null
    if (!level) continue
    const text = (block?.title ?? nodeText(node)).replace(/\s+/g, ' ').trim()
    if (!text) continue
    const slug =
      text
        .normalize('NFKD')
        .replace(/\p{M}/gu, '')
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s-]/gu, '')
        .trim()
        .replace(/[\s-]+/g, '-') || 'heading'
    const base = `section-${slug}`
    let id = base
    let suffix = 2
    while (usedIds.has(id)) id = `${base}-${suffix++}`
    usedIds.add(id)
    const heading: ArticleHeading = { id, text, level }
    headings.set(node, heading)

    if (level === 2) {
      section = { ...heading, children: [] }
      sections.push(section)
    } else {
      section?.children.push(heading)
    }
  }

  return { headings, sections }
}
