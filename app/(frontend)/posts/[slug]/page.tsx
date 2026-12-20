import { permanentRedirect } from 'next/navigation'

type Args = {
  params: Promise<{
    slug: string
  }>
}

export default async function PostSlugRedirect({ params }: Args) {
  const { slug } = await params
  permanentRedirect(`/blog/${slug}`)
}
