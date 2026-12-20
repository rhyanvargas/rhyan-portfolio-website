const POST_SLUG = /^\/posts\/([^/]+)$/

/** Permanent public IA move: `/posts` → `/blog`. */
export function blogRedirectPath(pathname: string): string | null {
  if (pathname === '/posts') return '/blog'
  const match = POST_SLUG.exec(pathname)
  if (!match?.[1]) return null
  return `/blog/${match[1]}`
}
