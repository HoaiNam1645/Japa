import type { MetadataRoute } from 'next'
import { STORE_FALLBACK } from '@/config/store'

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = [
    {
      url:             STORE_FALLBACK.url,
      lastModified:    new Date(),
      changeFrequency: 'weekly',
      priority:        1,
    },
    {
      url:             new URL('/blog', STORE_FALLBACK.url).toString(),
      lastModified:    new Date(),
      changeFrequency: 'weekly',
      priority:        0.8,
    },
    {
      url:             new URL('/wagyu', STORE_FALLBACK.url).toString(),
      lastModified:    new Date(),
      changeFrequency: 'weekly',
      priority:        0.9,
    },
  ]

  return staticPages
}
