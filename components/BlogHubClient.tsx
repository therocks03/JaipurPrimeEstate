'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Search } from 'lucide-react';
import SmartImage from '@/components/SmartImage';

export interface BlogListItem {
  id: number;
  slug: string;
  title: string;
  category: string | null;
  author: string | null;
  read_time: string | null;
  date_label: string | null;
  img: string | null;
  excerpt: string | null;
}

const FALLBACK_BLOG_IMG =
  'ht' + 'tps://images.unsplash.com/photo-1560518883-ce09059eeffa?w=1200&q=80';

export default function BlogHubClient({ blogs }: { blogs: BlogListItem[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(
        blogs
          .map((b) => (b.category || 'Market Guide').trim())
          .filter(Boolean)
      )
    );
    return ['All', ...unique];
  }, [blogs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return blogs.filter((b) => {
      const cat = (b.category || 'Market Guide').trim();
      if (category !== 'All' && cat !== category) return false;
      if (!q) return true;
      return [b.title, b.excerpt, b.category, b.author]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [blogs, category, query]);

  if (blogs.length === 0) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center space-y-2">
        <BookOpen className="w-7 h-7 text-[#9A7418] mx-auto" />
        <h2 className="text-base font-semibold text-slate-900">
          Buyer guides are on the way
        </h2>
        <p className="text-xs text-slate-600 max-w-md mx-auto">
          New Jaipur market insights, JDA/RERA checklists, and corridor explainers published in
          the admin dashboard will appear here automatically.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-stone-200 bg-white p-4 space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search guides (e.g., 90B, RERA, Tonk Road, Ring Road)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF8F4] border border-stone-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#D4AF37]/70"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`text-xs px-3 py-1.5 rounded-full border font-medium transition ${
                category === cat
                  ? 'bg-[#D4AF37] border-[#D4AF37] text-[#07090D]'
                  : 'bg-[#FAF8F4] border-stone-200 text-slate-700 hover:border-[#D4AF37]/60'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-slate-600">
          No articles matched &ldquo;{query}&rdquo;. Try a broader keyword or select All categories.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((b, idx) => (
            <Link
              key={b.id}
              href={`/blog/${b.slug}`}
              className="group rounded-2xl overflow-hidden border border-stone-200 bg-white hover:border-[#D4AF37]/70 transition flex flex-col shadow-sm"
            >
              <div className="relative h-44 w-full overflow-hidden">
                <SmartImage
                  src={b.img || FALLBACK_BLOG_IMG}
                  alt={b.title}
                  eager={idx === 0}
                  className="group-hover:scale-105 transition duration-500"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <span className="inline-block text-[10px] uppercase tracking-[0.18em] font-semibold text-[#9A7418]">
                    {b.category || 'Market Guide'}
                  </span>
                  <h2 className="text-base font-semibold text-slate-900 group-hover:text-[#8C6812] transition leading-snug line-clamp-2">
                    {b.title}
                  </h2>
                  {b.excerpt && (
                    <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                      {b.excerpt}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-stone-200 text-[11px] text-slate-500 gap-2">
                  <span className="truncate">
                    {b.date_label || b.author || 'Jaipur PrimeEstate'}
                    {b.read_time ? ` · ${b.read_time}` : ''}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#8C6812] shrink-0">
                    Read
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}