import type { ReactNode } from 'react'

import type { RenderedHeadingTag } from '@/lib/article-outline'

type Props = {
  children: ReactNode
  id?: string
  level: RenderedHeadingTag
  text?: string
}

export function ArticleHeading({ children, id, level, text }: Props) {
  const Tag = level
  return (
    <Tag id={id} tabIndex={id ? -1 : undefined} className="article-heading">
      {children}
      {id && text ? (
        <a
          href={`#${encodeURIComponent(id)}`}
          className="article-heading-link"
          aria-label={`Link to ${text}`}
        >
          <span aria-hidden="true">#</span>
        </a>
      ) : null}
    </Tag>
  )
}
