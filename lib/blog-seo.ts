import type { Metadata } from 'next'

import { portfolioConfig } from '@/config/portfolio'
import type { PublicMedia, PublicPost, PublicPostSummary } from '@/lib/posts-public'

function trimSlash(url: string): string {
  return url.replace(/\/+$/, '')
}

export function absoluteUrl(siteUrl: string, pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl
  if (pathOrUrl === '/') return trimSlash(siteUrl)
  const path = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`
  return `${trimSlash(siteUrl)}${path}`
}

function postTitle(post: PublicPostSummary): string {
  return post.meta.title?.trim() || post.title
}

function postDescription(post: PublicPostSummary): string {
  return (
    post.meta.description?.trim() ||
    post.excerpt?.trim() ||
    `${post.title} — Rhyan Vargas`
  )
}

function postImage(post: PublicPostSummary): PublicMedia | null {
  return post.meta.image ?? post.featuredImage
}

export function buildPostMetadata(
  post: PublicPostSummary,
  siteUrl: string,
): Metadata {
  const title = postTitle(post)
  const description = postDescription(post)
  const canonical = absoluteUrl(siteUrl, `/blog/${post.slug}`)
  const image = postImage(post)
  const images = image ? [absoluteUrl(siteUrl, image.url)] : undefined

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: 'article',
      images,
    },
    twitter: {
      card: images ? 'summary_large_image' : 'summary',
      title,
      description,
      images,
    },
  }
}

export function buildBlogIndexMetadata(siteUrl: string): Metadata {
  const canonical = absoluteUrl(siteUrl, '/blog')
  return {
    title: 'Blog',
    description: 'Writing from Payload.',
    alternates: { canonical },
    openGraph: {
      title: 'Blog',
      description: 'Writing from Payload.',
      url: canonical,
      type: 'website',
    },
  }
}

export function buildBlogPostingJsonLd(
  post: PublicPost,
  siteUrl: string,
): Record<string, unknown> {
  const url = absoluteUrl(siteUrl, `/blog/${post.slug}`)
  const image = post.featuredImage ?? post.meta.image
  const jsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    author: {
      '@type': 'Person',
      name: `${portfolioConfig.personal.firstName} ${portfolioConfig.personal.lastName}`,
      url: absoluteUrl(siteUrl, '/'),
    },
    mainEntityOfPage: url,
    url,
  }

  if (post.publishedAt) {
    jsonLd.datePublished = post.publishedAt
  }
  if (post.updatedAt) {
    jsonLd.dateModified = post.updatedAt
  }
  if (image) {
    jsonLd.image = [absoluteUrl(siteUrl, image.url)]
  }

  return jsonLd
}

export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}
