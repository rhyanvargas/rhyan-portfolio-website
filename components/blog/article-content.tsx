import {
  RichText,
  type JSXConvertersFunction,
} from '@payloadcms/richtext-lexical/react'

import type { ArticleHeading } from '@/lib/article-outline'

type Props = {
  content: unknown
  headings: ReadonlyMap<object, ArticleHeading>
}

export function ArticleContent({ content, headings }: Props) {
  const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
    ...defaultConverters,
    heading: ({ node, nodesToJSX }) => {
      const heading = headings.get(node)
      // Old articles may contain body H1s. The page title remains the sole H1.
      const Tag =
        node.tag === 'h3' ||
        node.tag === 'h4' ||
        node.tag === 'h5' ||
        node.tag === 'h6'
          ? node.tag
          : 'h2'
      return (
        <Tag
          id={heading?.id}
          tabIndex={heading ? -1 : undefined}
          className="article-heading"
        >
          {nodesToJSX({ nodes: node.children })}
          {heading ? (
            <a
              href={`#${encodeURIComponent(heading.id)}`}
              className="article-heading-link"
              aria-label={`Link to ${heading.text}`}
            >
              <span aria-hidden="true">#</span>
            </a>
          ) : null}
        </Tag>
      )
    },
  })

  return (
    <RichText
      className="blog-prose"
      converters={converters}
      data={content as Parameters<typeof RichText>[0]['data']}
    />
  )
}
