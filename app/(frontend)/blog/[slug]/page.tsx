import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'

import { ArticleContent } from '@/components/blog/article-content'
import { ArticleOutline } from '@/components/blog/article-outline'
import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { RefreshRouteOnSave } from '@/components/refresh-route-on-save'
import { portfolioConfig } from '@/config/portfolio'
import { buildArticleOutline } from '@/lib/article-outline'
import {
  buildBlogPostingJsonLd,
  buildPostMetadata,
  serializeJsonLd,
} from '@/lib/blog-seo'
import { formatPublishedDate } from '@/lib/format-date'
import { getPostBySlug } from '@/lib/posts'
import { getServerURL } from '@/lib/preview'

export const dynamic = 'force-dynamic'

type Args = {
  params: Promise<{
    slug: string
  }>
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const { isEnabled: isDraft } = await draftMode()
  const post = await getPostBySlug(slug, { draft: isDraft })
  if (!post || isDraft) return {}
  return buildPostMetadata(post, getServerURL())
}

export default async function BlogPostPage({ params }: Args) {
  const { slug } = await params
  const { isEnabled: isDraft } = await draftMode()
  const post = await getPostBySlug(slug, { draft: isDraft })

  if (!post) {
    notFound()
  }

  const published = formatPublishedDate(post.publishedAt)
  const jsonLd = !isDraft ? buildBlogPostingJsonLd(post, getServerURL()) : null
  const { headings, sections } = buildArticleOutline(post.content)

  return (
    <main className="min-h-screen">
      {isDraft ? <RefreshRouteOnSave /> : null}
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
        />
      ) : null}
      <Navigation />
      <article
        className={`blog-article${sections.length >= 2 ? ' blog-article-with-outline' : ''}`}
      >
        <header className="blog-article-header">
          {isDraft ? (
            <p className="mb-4 rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2 font-mono text-xs text-amber-700 dark:text-amber-300">
              Draft preview — unpublished changes may be visible.
            </p>
          ) : null}
          <p className="mb-6">
            <Link
              href="/blog"
              className="scroll-mt-20 text-sm text-muted-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
            >
              ← All posts
            </Link>
          </p>
          <h1 className="blog-article-title">{post.title}</h1>
          <p className="blog-article-byline">
            <Link href="/">
              {portfolioConfig.personal.firstName}{' '}
              {portfolioConfig.personal.lastName}
            </Link>
            {published ? (
              <time dateTime={post.publishedAt}>{published}</time>
            ) : null}
          </p>
          {post.featuredImage ? (
            <div className="relative mt-8 overflow-hidden rounded-lg">
              <Image
                src={post.featuredImage.url}
                alt={post.featuredImage.alt}
                width={post.featuredImage.width ?? 960}
                height={post.featuredImage.height ?? 540}
                className="h-auto w-full object-cover"
                priority
              />
            </div>
          ) : null}
        </header>
        <ArticleOutline sections={sections} />
        <ArticleContent content={post.content} headings={headings} />
        <footer className="blog-article-footer">
          {post.tags.length > 0 ? (
            <ul aria-label="Topics" className="flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-md border border-border px-2 py-1 font-mono text-xs text-muted-foreground"
                >
                  {tag}
                </li>
              ))}
            </ul>
          ) : null}
          <Link href="/blog" className="text-sm underline underline-offset-4">
            ← All posts
          </Link>
        </footer>
      </article>
      <Footer />
    </main>
  )
}
