import {
  RichText,
  type JSXConvertersFunction,
} from '@payloadcms/richtext-lexical/react'

import { renderedHeadingTag, type ArticleHeading } from '@/lib/article-outline'

type Props = {
  content: unknown
  headings: ReadonlyMap<object, ArticleHeading>
}

export function ArticleContent({ content, headings }: Props) {
  const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
    ...defaultConverters,
    heading: ({ node, nodesToJSX }) => {
      const heading = headings.get(node)
      const Tag = renderedHeadingTag(node.tag)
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
