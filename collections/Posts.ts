import { BlocksFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import type { CollectionConfig } from 'payload'

import { articleBlocks } from '@/collections/article-blocks'
import { authenticated } from '@/lib/payload-access'
import { getServerURL } from '@/lib/preview'

export const Posts: CollectionConfig = {
  slug: 'posts',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'publishedAt', '_status', 'updatedAt'],
    livePreview: {
      url: ({ data }) => {
        const slug = typeof data?.slug === 'string' ? data.slug : ''
        if (!slug) return null
        // Relative path keeps the admin iframe same-origin (required under Vercel SSO).
        return `/blog/${slug}`
      },
    },
    preview: (doc) => {
      const slug = typeof doc?.slug === 'string' ? doc.slug : ''
      if (!slug) return null
      const params = new URLSearchParams({
        collection: 'posts',
        slug,
        path: `/blog/${slug}`,
        previewSecret: process.env.PREVIEW_SECRET || '',
      })
      return `${getServerURL()}/next/preview?${params.toString()}`
    },
  },
  versions: {
    drafts: {
      autosave: {
        interval: 375,
      },
      schedulePublish: true,
    },
  },
  access: {
    read: ({ req: { user } }) => {
      if (user) return true
      return {
        _status: {
          equals: 'published',
        },
      }
    },
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    beforeChange: [
      ({ data, originalDoc }) => {
        const nextStatus = data?._status ?? originalDoc?._status
        const nextPublishedAt = data?.publishedAt ?? originalDoc?.publishedAt
        if (nextStatus === 'published' && !nextPublishedAt) {
          return {
            ...data,
            publishedAt: new Date().toISOString(),
          }
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'excerpt',
      type: 'textarea',
      admin: {
        description: 'Short plain text for index cards and metadata fallback.',
      },
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: {
        date: {
          pickerAppearance: 'dayAndTime',
        },
        description: 'Set automatically on first publish when empty.',
      },
    },
    {
      name: 'tags',
      type: 'text',
      hasMany: true,
      admin: {
        description:
          'Short topic labels for this post. Not Technologies or Skills.',
      },
    },
    {
      name: 'agentSummary',
      type: 'textarea',
      admin: {
        description: 'Short plain text for agents and /llms.txt.',
      },
    },
    {
      name: 'featuredImage',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'content',
      type: 'richText',
      required: true,
      editor: lexicalEditor({
        features: ({ defaultFeatures }) => [
          ...defaultFeatures,
          BlocksFeature({ blocks: articleBlocks }),
        ],
      }),
    },
  ],
}
