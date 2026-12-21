'use client'

import { useEffect, useRef, useState, type MouseEvent } from 'react'

import type { ArticleSection } from '@/lib/article-outline'

type Props = {
  sections: ArticleSection[]
}

export function ArticleOutline({ sections }: Props) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const mobile = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    if (sections.length < 2) return
    const headings = sections
      .flatMap((section) => [section, ...section.children])
      .map(({ id }) => document.getElementById(id))
      .filter((element): element is HTMLElement => element !== null)
    let frame = 0
    const update = () => {
      let current: string | null = null
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top <= 104) current = heading.id
      }
      if (
        window.scrollY > 0 &&
        window.scrollY + window.innerHeight >=
          document.documentElement.scrollHeight - 4
      ) {
        current = headings.at(-1)?.id ?? current
      }
      setActiveId(current)
    }
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(update)
    }
    const onHashChange = () => {
      try {
        const id = decodeURIComponent(window.location.hash.slice(1))
        headings
          .find((heading) => heading.id === id)
          ?.focus({ preventScroll: true })
      } catch {
        // A manually entered malformed fragment is not an article target.
      }
      onScroll()
    }
    onHashChange()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    window.addEventListener('hashchange', onHashChange)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('hashchange', onHashChange)
    }
  }, [sections])

  if (sections.length < 2) return null

  const onNavigate = (event: MouseEvent<HTMLElement>) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return
    const link =
      event.target instanceof Element ? event.target.closest('a') : null
    if (!link?.hash) return
    const heading = document.getElementById(
      decodeURIComponent(link.hash.slice(1)),
    )
    if (!heading) return
    if (mobile.current) mobile.current.open = false
    heading.focus({ preventScroll: true })
    // Let the browser handle hash/history and the shared CSS scroll offset.
  }
  const activeSection = sections.find(
    (section) =>
      section.id === activeId ||
      section.children.some((heading) => heading.id === activeId),
  )

  const headingLink = ({ id, text }: { id: string; text: string }) => (
    <a
      href={`#${encodeURIComponent(id)}`}
      aria-current={activeId === id ? 'location' : undefined}
    >
      {text}
    </a>
  )

  const links = (
    <ol className="article-outline-list">
      {sections.map((section) => (
        <li
          key={section.id}
          className={section.children.length ? 'has-subsections' : undefined}
        >
          {headingLink(section)}
          {section.children.length ? (
            <details
              className="article-subsections"
              open={activeId === null || activeSection?.id === section.id}
            >
              <summary aria-label={`Subsections of ${section.text}`}>
                <span aria-hidden="true">⌄</span>
              </summary>
              <ol>
                {section.children.map((heading) => (
                  <li key={heading.id}>{headingLink(heading)}</li>
                ))}
              </ol>
            </details>
          ) : null}
        </li>
      ))}
    </ol>
  )

  return (
    <aside className="article-outline">
      <nav
        className="article-outline-desktop"
        aria-label="On this page"
        onClick={onNavigate}
      >
        <p className="article-outline-title">On this page</p>
        {links}
      </nav>
      <details ref={mobile} className="article-outline-mobile">
        <summary>
          On this page <span>{sections.length} sections</span>
        </summary>
        <nav aria-label="On this page" onClick={onNavigate}>
          {links}
        </nav>
      </details>
    </aside>
  )
}
