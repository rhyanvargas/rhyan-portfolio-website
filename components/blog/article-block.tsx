import { readArticleBlock, type ArticleBlock } from '@/lib/article-blocks'
import type { ArticleHeading as ArticleHeadingData } from '@/lib/article-outline'

import { ArticleHeading } from './article-heading'

type Props = {
  heading?: ArticleHeadingData
  node: object
}

function BlockTitle({
  block,
  heading,
}: {
  block: ArticleBlock
  heading?: ArticleHeadingData
}) {
  if (!block.title) return null
  return (
    <ArticleHeading id={heading?.id} level="h2" text={block.title}>
      {block.title}
    </ArticleHeading>
  )
}

export function ArticleBlockView({ heading, node }: Props) {
  const block = readArticleBlock(node)
  if (!block) return null

  switch (block.type) {
    case 'chart': {
      const maximum = Math.max(0, ...block.points.map((point) => point.value))
      return (
        <figure className="article-block article-chart">
          <BlockTitle block={block} heading={heading} />
          {block.points.length > 0 ? (
            <div className="article-chart-plot">
              {block.points.map((point, index) => (
                <div
                  className="article-chart-row"
                  key={`${point.label}-${index}`}
                >
                  <span>{point.label}</span>
                  <div
                    className="article-chart-track"
                    role="meter"
                    aria-label={point.label}
                    aria-valuemin={0}
                    aria-valuemax={maximum}
                    aria-valuenow={point.value}
                    aria-valuetext={String(point.value)}
                  >
                    <span
                      className="article-chart-bar"
                      style={{
                        width:
                          maximum === 0
                            ? '0%'
                            : `${(point.value / maximum) * 100}%`,
                      }}
                    />
                  </div>
                  <span>{point.value}</span>
                </div>
              ))}
            </div>
          ) : null}
          {block.caption ? <figcaption>{block.caption}</figcaption> : null}
        </figure>
      )
    }
    case 'flow':
      return (
        <section className="article-block article-flow-block">
          <BlockTitle block={block} heading={heading} />
          <ol className="article-flow" aria-label={block.title || undefined}>
            {block.steps.map((step, index) => (
              <li key={`${step.label}-${index}`}>
                <p>{step.label}</p>
                {step.detail ? <p>{step.detail}</p> : null}
                {index < block.steps.length - 1 ? (
                  <span className="article-flow-next" aria-hidden="true">
                    ↓
                  </span>
                ) : null}
              </li>
            ))}
          </ol>
        </section>
      )
    case 'embed':
      return (
        <figure className="article-block article-embed">
          <BlockTitle block={block} heading={heading} />
          <div
            className="article-embed-html"
            dangerouslySetInnerHTML={{ __html: block.html }}
          />
          {block.caption ? <figcaption>{block.caption}</figcaption> : null}
        </figure>
      )
    case 'timeline':
      return (
        <section className="article-block article-timeline-block">
          <BlockTitle block={block} heading={heading} />
          <ol
            className="article-timeline"
            aria-label={block.title || undefined}
          >
            {block.events.map((event, index) => (
              <li key={`${event.label}-${index}`}>
                {event.when ? <time>{event.when}</time> : null}
                <p>{event.label}</p>
                {event.detail ? <p>{event.detail}</p> : null}
              </li>
            ))}
          </ol>
        </section>
      )
    default: {
      const unknown: never = block
      return unknown
    }
  }
}
