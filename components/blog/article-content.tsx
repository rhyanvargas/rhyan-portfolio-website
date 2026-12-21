import {
  RichText,
  type JSXConvertersFunction,
} from '@payloadcms/richtext-lexical/react'

import { ArticleBlockView } from '@/components/blog/article-block'
import { ArticleHeading } from '@/components/blog/article-heading'
import {
  renderedHeadingTag,
  type ArticleHeading as ArticleHeadingData,
} from '@/lib/article-outline'

type Props = {
  content: unknown
  headings: ReadonlyMap<object, ArticleHeadingData>
}

const blockConverter =
  (headings: ReadonlyMap<object, ArticleHeadingData>) =>
  ({ node }: { node: object }) => (
    <ArticleBlockView heading={headings.get(node)} node={node} />
  )

export function ArticleContent({ content, headings }: Props) {
  const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
    ...defaultConverters,
    heading: ({ node, nodesToJSX }) => {
      const heading = headings.get(node)
      return (
        <ArticleHeading
          id={heading?.id}
          level={renderedHeadingTag(node.tag)}
          text={heading?.text}
        >
          {nodesToJSX({ nodes: node.children })}
        </ArticleHeading>
      )
    },
    blocks: {
      chart: blockConverter(headings),
      flow: blockConverter(headings),
      timeline: blockConverter(headings),
      embed: blockConverter(headings),
    },
    unknown: () => null,
  })

  return (
    <RichText
      className="blog-prose"
      converters={converters}
      data={content as Parameters<typeof RichText>[0]['data']}
    />
  )
}
