import type { Metadata } from 'next'
import Link from 'next/link'

import { Navigation } from '@/components/navigation'
import { Footer } from '@/components/footer'
import { buildBlogIndexMetadata } from '@/lib/blog-seo'
import { formatPublishedDate } from '@/lib/format-date'
import { getPublishedPosts } from '@/lib/posts'
import { getServerURL } from '@/lib/preview'

export const dynamic = 'force-dynamic'

export function generateMetadata(): Metadata {
  return buildBlogIndexMetadata(getServerURL())
}

export default async function BlogPage() {
  const posts = await getPublishedPosts()

  return (
    <main className="min-h-screen">
      <Navigation />
      <section className="mx-auto max-w-3xl px-6 pb-16 pt-24">
        <h1 className="text-3xl font-semibold tracking-tight">Blog</h1>
        <p className="mt-2 text-muted-foreground">Writing from Payload.</p>
        {posts.length === 0 ? (
          <p className="mt-8 text-muted-foreground">No published posts yet.</p>
        ) : (
          <ul className="mt-8 space-y-8">
            {posts.map((post) => {
              const published = formatPublishedDate(post.publishedAt)
              return (
                <li key={post.id}>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="text-lg font-medium text-primary underline-offset-4 hover:underline"
                  >
                    {post.title}
                  </Link>
                  {published ? (
                    <p className="mt-1 text-sm text-muted-foreground">{published}</p>
                  ) : null}
                  {post.excerpt ? (
                    <p className="mt-2 text-muted-foreground">{post.excerpt}</p>
                  ) : null}
                </li>
              )
            })}
          </ul>
        )}
      </section>
      <Footer />
    </main>
  )
}
