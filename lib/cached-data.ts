import { cacheLife, cacheTag } from 'next/cache';
import { createPublicSupabase } from '@/lib/seo';
import type { PropertyCardItem } from '@/lib/property-utils';
import type { BlogListItem } from '@/components/BlogHubClient';

export interface SitemapSlugRow {
  slug: string;
  created_at: string | null;
}

export async function getActiveProperties(): Promise<PropertyCardItem[]> {
  'use cache';
  cacheLife('hours');
  cacheTag('properties');

  const supabase = createPublicSupabase();
  if (!supabase) return [];

  const { data } = await supabase
    .from('properties')
    .select(
      'id, slug, name, price, plot_size, location, tag, road_width, rera_number, status, image_url'
    )
    .neq('status', 'Sold')
    .order('created_at', { ascending: false });

  return (data || []) as PropertyCardItem[];
}

export async function getPublishedBlogs(): Promise<BlogListItem[]> {
  'use cache';
  cacheLife('hours');
  cacheTag('blogs');

  const supabase = createPublicSupabase();
  if (!supabase) return [];

  const { data } = await supabase
    .from('blogs')
    .select('id, slug, title, category, author, read_time, date_label, img, excerpt')
    .eq('status', 'published')
    .order('created_at', { ascending: false });

  return (data || []) as BlogListItem[];
}

export async function getSitemapSlugs(): Promise<{
  properties: SitemapSlugRow[];
  blogs: SitemapSlugRow[];
}> {
  'use cache';
  cacheLife('hours');
  cacheTag('properties');
  cacheTag('blogs');

  const supabase = createPublicSupabase();
  if (!supabase) return { properties: [], blogs: [] };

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

  return {
    properties: (properties || []) as SitemapSlugRow[],
    blogs: (blogs || []) as SitemapSlugRow[],
  };
}