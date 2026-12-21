import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import { RichText } from '@payloadcms/richtext-lexical/react'

import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { RefreshRouteOnSave } from '@/components/refresh-route-on-save'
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
      <article className="mx-auto max-w-3xl wrap-anywhere px-6 pb-16 pt-24">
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
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{post.title}</h1>
        {published ? (
          <p className="mt-3 text-sm text-muted-foreground">{published}</p>
        ) : null}
        {post.tags.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-2">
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
        <RichText className="blog-prose mt-8" data={post.content as never} />
      </article>
      <Footer />
    </main>
  )
}
