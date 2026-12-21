import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { ArticleOutline } from './article-outline'

const sections = [
  {
    id: 'section-start',
    text: 'Start here',
    level: 2 as const,
    children: [{ id: 'section-detail', text: 'The detail', level: 3 as const }],
  },
  {
    id: 'section-finish',
    text: 'Finish here',
    level: 2 as const,
    children: [],
  },
]

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  window.history.replaceState(null, '', '/')
})

function setup() {
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    callback(0)
    return 1
  })
  vi.stubGlobal('cancelAnimationFrame', vi.fn())
  render(
    <>
      <ArticleOutline sections={sections} />
      <h2 id="section-start" tabIndex={-1}>
        Start here
      </h2>
      <h3 id="section-detail" tabIndex={-1}>
        The detail
      </h3>
      <h2 id="section-finish" tabIndex={-1}>
        Finish here
      </h2>
    </>,
  )
}

it('closes the mobile outline and focuses its anchor without canceling native hash navigation', () => {
  setup()
  const disclosure = screen.getByText('On this page', {
    selector: 'summary',
  }).parentElement!
  disclosure.setAttribute('open', '')
  const link = within(disclosure).getByRole('link', { name: 'Finish here' })
  const notCanceled = fireEvent.click(link)
  expect(notCanceled).toBe(true)
  expect(disclosure).not.toHaveAttribute('open')
  expect(document.getElementById('section-finish')).toHaveFocus()
  expect(link).toHaveAttribute('href', '#section-finish')
})

it('tracks the last heading above the reading line without adding history entries', () => {
  setup()
  const start = document.getElementById('section-start')!
  const detail = document.getElementById('section-detail')!
  const finish = document.getElementById('section-finish')!
  vi.spyOn(start, 'getBoundingClientRect').mockReturnValue({
    top: -200,
  } as DOMRect)
  vi.spyOn(detail, 'getBoundingClientRect').mockReturnValue({
    top: 90,
  } as DOMRect)
  vi.spyOn(finish, 'getBoundingClientRect').mockReturnValue({
    top: 600,
  } as DOMRect)
  const previousURL = window.location.href
  act(() => {
    fireEvent.scroll(window)
  })
  const nav = screen.getAllByRole('navigation', { name: 'On this page' })[0]
  expect(within(nav).getByRole('link', { name: 'The detail' })).toHaveAttribute(
    'aria-current',
    'location',
  )
  expect(
    within(nav).getByRole('link', { name: 'Start here' }),
  ).not.toHaveAttribute('aria-current')
  expect(window.location.href).toBe(previousURL)
})

it('focuses a direct or history-restored fragment and ignores malformed fragments', () => {
  setup()
  window.history.pushState(null, '', '#section-detail')
  act(() => {
    fireEvent(window, new HashChangeEvent('hashchange'))
  })
  expect(document.getElementById('section-detail')).toHaveFocus()
  window.history.replaceState(null, '', '#%invalid')
  expect(() =>
    act(() => {
      fireEvent(window, new HashChangeEvent('hashchange'))
    }),
  ).not.toThrow()
})

it('keeps modified clicks available for opening a heading in another tab', () => {
  setup()
  const disclosure = screen.getByText('On this page', {
    selector: 'summary',
  }).parentElement!
  disclosure.setAttribute('open', '')
  fireEvent.click(
    within(disclosure).getByRole('link', { name: 'Finish here' }),
    { ctrlKey: true },
  )
  expect(disclosure).toHaveAttribute('open')
  expect(document.getElementById('section-finish')).not.toHaveFocus()
})
