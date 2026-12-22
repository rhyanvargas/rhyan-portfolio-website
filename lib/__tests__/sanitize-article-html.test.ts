import { spawnSync } from 'node:child_process'
import { resolve } from 'node:path'
import { expect, it } from 'vitest'

import { sanitizeArticleHtml } from '../sanitize-article-html'

const animatedFlow = `<svg viewBox="0 0 220 48" role="img" aria-label="Review flow">
  <rect x="4" y="8" width="72" height="32" rx="4"></rect>
  <text x="40" y="28">Draft</text>
  <path d="M80 24 H120" stroke="currentColor" fill="none">
    <animate attributeName="stroke-dashoffset" from="16" to="0" dur="1s" repeatCount="indefinite"></animate>
  </path>
  <rect x="124" y="8" width="72" height="32" rx="4"></rect>
  <text x="160" y="28">Review</text>
</svg>`

it('keeps an animated SVG flowchart and drops scripts, handlers, and unsafe links', () => {
  const clean = sanitizeArticleHtml(`${animatedFlow}
    <script>window.stolen = true</script>
    <img src="x" onerror="window.stolen = true">
    <a href="javascript:alert(1)">bad link</a>
    <foreignObject><body onload="window.stolen = true"></body></foreignObject>
    <iframe src="https://example.com"></iframe>`)

  expect(clean).toContain('<svg')
  expect(clean).toContain('viewBox')
  expect(clean).toContain('<animate')
  expect(clean).toContain('from="16"')
  expect(clean).toContain('to="0"')
  expect(clean).toContain('Review flow')
  expect(clean).toContain('Draft')
  expect(clean).not.toContain('script')
  expect(clean).not.toContain('onerror')
  expect(clean).not.toContain('javascript:')
  expect(clean).not.toContain('foreignObject')
  expect(clean).not.toContain('iframe')
  expect(clean).not.toContain('stolen')
  expect(clean).not.toContain('<img ')
})

it('keeps animateMotion path data so a dot can follow a flowchart line', () => {
  const clean = sanitizeArticleHtml(`<svg viewBox="0 0 120 24">
    <circle r="4" fill="yellow">
      <animateMotion dur="3s" repeatCount="indefinite" path="M8 12 H112"></animateMotion>
    </circle>
  </svg>`)

  expect(clean).toContain('<animateMotion')
  expect(clean).toContain('path="M8 12 H112"')
  expect(clean).toContain('dur="3s"')
})

it('keeps an image only when its source is https or a site path', () => {
  expect(
    sanitizeArticleHtml('<img src="https://example.com/flow.png" alt="Flow">'),
  ).toContain('https://example.com/flow.png')
  expect(
    sanitizeArticleHtml('<img src="/media/flow.png" alt="Flow">'),
  ).toContain('/media/flow.png')
  expect(sanitizeArticleHtml('<img src="x" alt="Broken">')).toBe('')
})

it('sanitizes SVG in Node without loading jsdom', () => {
  const result = spawnSync(
    'pnpm',
    [
      'exec',
      'tsx',
      '-e',
      `import { createRequire } from 'node:module'
import { sanitizeArticleHtml } from './lib/sanitize-article-html.ts'
const clean = sanitizeArticleHtml('<svg viewBox="0 0 8 8"><rect width="8" height="8"></rect></svg>')
if (!clean.includes('viewBox')) {
  console.error(clean)
  process.exit(3)
}
const require = createRequire(process.cwd() + '/')
const leaked = Object.keys(require.cache).filter((id) =>
  id.includes('/jsdom/') ||
  id.includes('/isomorphic-dompurify/') ||
  id.includes('@exodus/bytes') ||
  id.includes('@exodus+bytes'),
)
if (leaked.length > 0) {
  console.error(leaked.slice(0, 8).join('\\n'))
  process.exit(2)
}`,
    ],
    { cwd: resolve('.'), encoding: 'utf8' },
  )

  expect(result.status, result.stderr || result.stdout).toBe(0)
})

it('returns nothing for empty or oversized snippets', () => {
  expect(sanitizeArticleHtml('   ')).toBe('')
  expect(sanitizeArticleHtml(`<svg>${'x'.repeat(20001)}</svg>`)).toBe('')
})
