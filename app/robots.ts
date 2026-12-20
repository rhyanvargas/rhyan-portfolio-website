import type { MetadataRoute } from 'next'

import { buildRobots } from '@/lib/blog-discovery'
import { getServerURL } from '@/lib/preview'

export default function robots(): MetadataRoute.Robots {
  return buildRobots(getServerURL())
}
