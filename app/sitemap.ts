import type { MetadataRoute } from 'next';
import { SITE_URL, createPublicSupabase } from '@/lib/seo';
import { CORRIDORS } from '@/lib/corridors';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticHubEntries: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/property`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/visit`, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${SITE_URL}/plots`, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${SITE_URL}/blog`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE_URL}/calculator`, changeFrequency: 'monthly', priority: 0.75 },
    { url: `${SITE_URL}/about`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${SITE_URL}/privacy-policy`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/terms`, changeFrequency: 'yearly', priority: 0.3 },
    ...CORRIDORS.map((c) => ({
      url: `${SITE_URL}/plots/${c.slug}`,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
  ];

  const supabase = createPublicSupabase();
  if (!supabase) {
    return [{ url: SITE_URL, changeFrequency: 'daily', priority: 1 }, ...staticHubEntries];
  }

  const [{ data: properties }, { data: blogs }] = await Promise.all([
    supabase
      .from('properties')
      .select('slug, created_at')
      .neq('status', 'Sold')
      .order('created_at', { ascending: false }),
    supabase
      .from('blogs')
      .select('slug, created_at')
      .eq('status', 'published')
      .order('created_at', { ascending: false }),
  ]);

  const propertyEntries: MetadataRoute.Sitemap = (properties || [])
    .filter((p) => typeof p.slug === 'string' && p.slug.length > 0)
    .map((p) => ({
      url: `${SITE_URL}/property/${p.slug}`,
      lastModified: p.created_at ? new Date(p.created_at) : undefined,
      changeFrequency: 'weekly',
      priority: 0.9,
    }));

  const blogEntries: MetadataRoute.Sitemap = (blogs || [])
    .filter((b) => typeof b.slug === 'string' && b.slug.length > 0)
    .map((b) => ({
      url: `${SITE_URL}/blog/${b.slug}`,
      lastModified: b.created_at ? new Date(b.created_at) : undefined,
      changeFrequency: 'monthly',
      priority: 0.7,
    }));

  const latestDate = [...propertyEntries, ...blogEntries]
    .map((entry) => (entry.lastModified instanceof Date ? entry.lastModified.getTime() : 0))
    .reduce((max, t) => (t > max ? t : max), 0);

  return [
    {
      url: SITE_URL,
      lastModified: latestDate > 0 ? new Date(latestDate) : undefined,
      changeFrequency: 'daily',
      priority: 1,
    },
    ...staticHubEntries,
    ...propertyEntries,
    ...blogEntries,
  ];
}