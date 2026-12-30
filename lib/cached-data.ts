import { cacheLife, cacheTag } from 'next/cache';
import { createPublicSupabase } from '@/lib/seo';
import type { PropertyCardItem } from '@/lib/property-utils';
import type { BlogListItem } from '@/components/BlogHubClient';

export interface SitemapSlugRow {
  slug: string;
  created_at: string | null;
}

export interface CorridorPropertyRow {
  id: number;
  slug: string;
  name: string;
  price: string | null;
  plot_size: string | null;
  location: string | null;
  tag: string | null;
  road_width: string | null;
  image_url: string | null;
  description: string | null;
}

export interface PublicPropertyRow {
  id: number;
  slug: string;
  name: string;
  location: string | null;
  price: string | null;
  plot_size: string | null;
  tag: string | null;
  status: string | null;
  type: string | null;
  rera_number: string | null;
  road_width: string | null;
  possession: string | null;
  map_url?: string | null;
  maps_url?: string | null;
  google_maps_url?: string | null;
  image_url: string | null;
  images: string[] | null;
  amenities: string[] | null;
  description: string | null;
  created_at: string | null;
}

export interface PublicBlogRow {
  id: number;
  slug: string;
  title: string;
  category: string | null;
  author: string | null;
  read_time: string | null;
  date_label: string | null;
  img: string | null;
  excerpt: string | null;
  content: string | null;
  tags?: string[] | null;
  status: string | null;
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

export async function getActiveCorridorProperties(): Promise<CorridorPropertyRow[]> {
  'use cache';
  cacheLife('hours');
  cacheTag('properties');

  const supabase = createPublicSupabase();
  if (!supabase) return [];

  const { data } = await supabase
    .from('properties')
    .select('id, slug, name, price, plot_size, location, tag, road_width, image_url, description')
    .neq('status', 'Sold')
    .order('created_at', { ascending: false });

  return (data || []) as CorridorPropertyRow[];
}

export async function getPropertyBySlug(slug: string): Promise<PublicPropertyRow | null> {
  'use cache';
  cacheLife('hours');
  cacheTag('properties');

  const supabase = createPublicSupabase();
  if (!supabase) return null;

  const { data } = await supabase
    .from('properties')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  return (data as PublicPropertyRow | null) || null;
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

export async function getBlogBySlug(slug: string): Promise<PublicBlogRow | null> {
  'use cache';
  cacheLife('hours');
  cacheTag('blogs');

  const supabase = createPublicSupabase();
  if (!supabase) return null;

  const { data } = await supabase
    .from('blogs')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  return (data as PublicBlogRow | null) || null;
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