import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, MessageCircle } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { SITE_URL, createPublicSupabase, toSafeJsonLd } from '@/lib/seo';
import Navbar from '@/components/Navbar';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = createPublicSupabase();
  if (!supabase) {
    return { title: 'Market Guide | Jaipur PrimeEstate' };
  }

  const { data: blog } = await supabase
    .from('blogs')
    .select('title, excerpt, img')
    .eq('slug', slug)
    .maybeSingle();

  if (!blog) {
    return { title: 'Article Not Found | Jaipur PrimeEstate' };
  }

  const canonicalUrl = `${SITE_URL}/blog/${slug}`;
  const title = `${blog.title} | Jaipur PrimeEstate`;
  const description = (blog.excerpt || 'Jaipur real estate market guide from Jaipur PrimeEstate.').slice(0, 158);

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: 'Jaipur PrimeEstate',
      type: 'article',
      images: blog.img ? [{ url: blog.img, alt: blog.title }] : undefined,
    },
  };
}

async function BlogArticle({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: blog } = await supabase
    .from('blogs')
    .select('*')
    .eq('slug', slug)
    .single();

  if (!blog) notFound();

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: blog.title,
    description: blog.excerpt || undefined,
    image: blog.img || undefined,
    datePublished: blog.created_at || undefined,
    author: {
      '@type': 'Person',
      name: blog.author || 'Kedar Kholiya',
    },
    publisher: {
      '@type': 'RealEstateAgent',
      name: 'Jaipur PrimeEstate',
      url: SITE_URL,
    },
    mainEntityOfPage: `${SITE_URL}/blog/${blog.slug}`,
  };

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toSafeJsonLd(articleJsonLd) }}
      />

      <Link
        href="/#insights"
        className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-[#8C6812] transition"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Insights
      </Link>

      <div className="space-y-3">
        <span className="inline-block text-[11px] uppercase tracking-[0.2em] font-semibold text-[#9A7418]">
          {blog.category || 'Market Update'}
        </span>
        <h1 className="text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight leading-tight">
          {blog.title}
        </h1>
        <p className="text-xs text-slate-600">
          {blog.author || 'Mr. Kedar Kholiya'}
          {blog.date_label ? ` · ${blog.date_label}` : ''}
          {blog.read_time ? ` · ${blog.read_time}` : ''}
        </p>
      </div>

      {blog.img && (
        <img
          src={blog.img}
          alt={blog.title}
          className="w-full h-64 sm:h-96 object-cover rounded-2xl border border-stone-200"
        />
      )}

      {blog.excerpt && (
        <p className="text-base text-slate-800 border-l-2 border-[#D4AF37] pl-4 leading-relaxed">
          {blog.excerpt}
        </p>
      )}

      <div className="text-sm sm:text-base text-slate-700 leading-8 whitespace-pre-line pt-2">
        {blog.content}
      </div>

      {Array.isArray(blog.tags) && blog.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-4">
          {blog.tags.map((tag: string, i: number) => (
            <span
              key={i}
              className="text-xs px-3 py-1 rounded-full bg-[#F1EDE4] border border-stone-200 text-slate-700"
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#F4F0E8] p-6 mt-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-900">Looking for verified plots in Jaipur?</p>
          <p className="text-xs text-slate-600 mt-0.5">
            Speak directly with Mr. Kedar Kholiya for JDA &amp; RERA options.
          </p>
        </div>
        <a
          href="https://wa.me/917054133390?text=Hi%20Jaipur%20PrimeEstate%2C%20I%20read%20your%20guide%20and%20want%20to%20discuss%20plots."
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#D4AF37] text-[#07090D] text-xs font-semibold hover:bg-[#E5C76B] transition"
        >
          <MessageCircle className="w-4 h-4" />
          WhatsApp +91 7054133390
        </a>
      </div>
    </article>
  );
}

export default function BlogPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="min-h-screen bg-[#FAF8F4] text-slate-900">
      <Navbar />
      <Suspense fallback={<div className="max-w-4xl mx-auto px-4 py-20 text-sm text-slate-600">Loading article...</div>}>
        <BlogArticle params={params} />
      </Suspense>
    </div>
  );
}