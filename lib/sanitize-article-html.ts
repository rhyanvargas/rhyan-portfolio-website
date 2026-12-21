import DOMPurify from 'isomorphic-dompurify'

const MAX_HTML_LENGTH = 20000

const animationTags = ['animate', 'animateTransform', 'animateMotion', 'set']
function isSafeImageSrc(src: string): boolean {
  return (
    src.startsWith('https://') || (src.startsWith('/') && !src.startsWith('//'))
  )
}

let hooksReady = false

function allowOnlySafeImages() {
  if (hooksReady) return
  hooksReady = true
  DOMPurify.addHook('uponSanitizeElement', (node, data) => {
    if (data.tagName !== 'img') return
    const element = node as {
      getAttribute?: (name: string) => string | null
      remove?: () => void
    }
    if (!element.getAttribute || !element.remove) return
    if (!isSafeImageSrc(element.getAttribute('src') ?? '')) element.remove()
  })
}

const animationAttributes = [
  'attributeName',
  'attributeType',
  'begin',
  'calcMode',
  'dur',
  'end',
  'fill',
  'from',
  'keyTimes',
  'repeatCount',
  'restart',
  'to',
  'type',
  'values',
]

/** Strip executable markup while keeping SVG shapes and SMIL animation. */
export function sanitizeArticleHtml(html: unknown): string {
  if (typeof html !== 'string') return ''
  const source = html.trim()
  if (!source || source.length > MAX_HTML_LENGTH) return ''

  allowOnlySafeImages()
  return DOMPurify.sanitize(source, {
    USE_PROFILES: { html: true, svg: true, svgFilters: true },
    ADD_TAGS: animationTags,
    ADD_ATTR: animationAttributes,
    FORBID_TAGS: [
      'base',
      'embed',
      'foreignObject',
      'form',
      'iframe',
      'link',
      'meta',
      'object',
      'script',
      'style',
    ],
    FORBID_ATTR: ['style'],
    ALLOW_DATA_ATTR: false,
  }).trim()
}
