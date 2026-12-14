import type { MetadataRoute } from 'next';
import { env } from '@/config/env';

export default function sitemap(): MetadataRoute.Sitemap {
  return ['', '/about', '/contact', '/privacy', '/terms'].map((p) => ({ url: `${env.appUrl}${p}`, changeFrequency: 'monthly', priority: p === '' ? 1 : 0.5 }));
}
