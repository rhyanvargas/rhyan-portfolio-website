import { use, type ReactNode } from 'react'
import { renderToReadableStream } from 'react-dom/server'
import { expect, it, vi } from 'vitest'

import RootLayout from './layout'

vi.mock('geist/font/sans', () => ({ GeistSans: { variable: 'sans' } }))
vi.mock('geist/font/mono', () => ({ GeistMono: { variable: 'mono' } }))
vi.mock('@vercel/analytics/next', () => ({ Analytics: () => null }))
vi.mock('@/components/theme-provider', () => ({
  ThemeProvider: ({ children }: { children: ReactNode }) => children,
}))

it('streams a slow article visibly without requiring JavaScript to reveal the page', async () => {
  const content = new Promise<ReactNode>((resolve) => {
    setTimeout(
      () =>
        resolve(
          <main>
            <h1>Readable article</h1>
          </main>,
        ),
      20,
    )
  })
  function Article() {
    return use(content)
  }
  const stream = await renderToReadableStream(
    <RootLayout>
      <Article />
    </RootLayout>,
  )
  const html = await new Response(stream).text()
  const document = new DOMParser().parseFromString(html, 'text/html')
  const title = document.querySelector('h1')
  expect(title?.textContent).toBe('Readable article')
  expect(title?.closest('[hidden]')).toBeNull()
})
