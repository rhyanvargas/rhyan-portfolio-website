import sanitizeHtml from 'sanitize-html'

const MAX_HTML_LENGTH = 20000

const svgTags = [
  'svg',
  'g',
  'defs',
  'desc',
  'title',
  'symbol',
  'use',
  'path',
  'rect',
  'circle',
  'ellipse',
  'line',
  'polyline',
  'polygon',
  'text',
  'tspan',
  'textPath',
  'marker',
  'linearGradient',
  'radialGradient',
  'stop',
  'clipPath',
  'mask',
  'pattern',
  'filter',
  'feBlend',
  'feColorMatrix',
  'feComponentTransfer',
  'feComposite',
  'feConvolveMatrix',
  'feDiffuseLighting',
  'feDisplacementMap',
  'feDistantLight',
  'feDropShadow',
  'feFlood',
  'feFuncA',
  'feFuncB',
  'feFuncG',
  'feFuncR',
  'feGaussianBlur',
  'feMerge',
  'feMergeNode',
  'feMorphology',
  'feOffset',
  'fePointLight',
  'feSpecularLighting',
  'feSpotLight',
  'feTile',
  'feTurbulence',
  'animate',
  'animateTransform',
  'animateMotion',
  'set',
]

const svgAttributes = [
  'id',
  'class',
  'role',
  'aria-label',
  'aria-hidden',
  'viewBox',
  'xmlns',
  'width',
  'height',
  'x',
  'y',
  'x1',
  'y1',
  'x2',
  'y2',
  'cx',
  'cy',
  'r',
  'rx',
  'ry',
  'd',
  'path',
  'points',
  'dx',
  'dy',
  'transform',
  'fill',
  'stroke',
  'stroke-width',
  'stroke-dasharray',
  'stroke-dashoffset',
  'stroke-linecap',
  'stroke-linejoin',
  'opacity',
  'fill-opacity',
  'stroke-opacity',
  'text-anchor',
  'dominant-baseline',
  'font-size',
  'font-family',
  'offset',
  'gradientUnits',
  'gradientTransform',
  'spreadMethod',
  'clip-path',
  'mask',
  'marker-start',
  'marker-mid',
  'marker-end',
  'attributeName',
  'attributeType',
  'begin',
  'calcMode',
  'dur',
  'end',
  'from',
  'keyTimes',
  'repeatCount',
  'restart',
  'to',
  'type',
  'values',
  'by',
]

function isSafeImageSrc(src: string): boolean {
  return (
    src.startsWith('https://') || (src.startsWith('/') && !src.startsWith('//'))
  )
}

function isSafeUseHref(href: string): boolean {
  return href.startsWith('#')
}

/** Strip executable markup while keeping SVG shapes and SMIL animation. */
export function sanitizeArticleHtml(html: unknown): string {
  if (typeof html !== 'string') return ''
  const source = html.trim()
  if (!source || source.length > MAX_HTML_LENGTH) return ''

  return sanitizeHtml(source, {
    allowedTags: [...sanitizeHtml.defaults.allowedTags, 'img', ...svgTags],
    allowedAttributes: {
      ...sanitizeHtml.defaults.allowedAttributes,
      img: ['src', 'alt', 'title', 'width', 'height'],
      '*': svgAttributes,
    },
    allowedSchemes: ['http', 'https', 'mailto', 'tel'],
    allowedSchemesByTag: {
      img: ['https'],
    },
    allowProtocolRelative: false,
    disallowedTagsMode: 'discard',
    nonTextTags: [
      'script',
      'style',
      'textarea',
      'option',
      'xmp',
      'iframe',
      'foreignObject',
      'noscript',
    ],
    exclusiveFilter(frame) {
      if (frame.tag === 'img') return !isSafeImageSrc(frame.attribs.src ?? '')
      if (frame.tag === 'use') {
        const href = frame.attribs.href ?? frame.attribs['xlink:href'] ?? ''
        return !isSafeUseHref(href)
      }
      return false
    },
    parser: {
      lowerCaseTags: false,
      lowerCaseAttributeNames: false,
    },
  }).trim()
}
