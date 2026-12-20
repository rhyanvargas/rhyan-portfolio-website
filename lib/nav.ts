export function resolveNavTarget(
  href: string,
  pathname: string,
): { kind: 'hash' | 'path'; href: string } {
  if (href.startsWith('#')) {
    if (pathname === '/') {
      return { kind: 'hash', href }
    }
    return { kind: 'path', href: `/${href}` }
  }

  return { kind: 'path', href }
}
