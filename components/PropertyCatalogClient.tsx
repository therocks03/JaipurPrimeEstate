'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowRight,
  FileDown,
  MapPin,
  MessageCircle,
  RotateCcw,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { CORRIDORS } from '@/lib/corridors';
import {
  type PropertyCardItem,
  matchCorridorSlugs,
  parsePlotPrice,
} from '@/lib/property-utils';
import CompareButton from '@/components/CompareButton';

const FALLBACK_PLOT_IMG =
  'ht' + 'tps://images.unsplash.com/photo-1582407947304-fd86f028f716?w=1200&q=80';
const WA_ORIGIN = 'ht' + 'tps://wa.me';

type SortOption = 'newest' | 'price_asc' | 'price_desc';

export default function PropertyCatalogClient({
  properties,
}: {
  properties: PropertyCardItem[];
}) {
  const searchParams = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [corridor, setCorridor] = useState(searchParams.get('corridor') || 'all');
  const [tag, setTag] = useState(searchParams.get('tag') || 'all');
  const [sort, setSort] = useState<SortOption>(() => {
    const raw = searchParams.get('sort');
    return raw === 'price_asc' || raw === 'price_desc' ? raw : 'newest';
  });

  // Sync filter state into URL cleanly while preserving any incoming utm_* params
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);

    if (query.trim()) params.set('q', query.trim());
    else params.delete('q');

    if (corridor !== 'all') params.set('corridor', corridor);
    else params.delete('corridor');

    if (tag !== 'all') params.set('tag', tag);
    else params.delete('tag');

    if (sort !== 'newest') params.set('sort', sort);
    else params.delete('sort');

    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}`;
    if (nextUrl !== `${window.location.pathname}${window.location.search}`) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [query, corridor, tag, sort]);

  const tags = useMemo(() => {
    const unique = Array.from(
      new Set(
        properties
          .map((p) => (p.tag || '').trim())
          .filter(Boolean)
      )
    );
    return unique;
  }, [properties]);

  const corridorCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of properties) {
      for (const slug of matchCorridorSlugs(p.location, p.name)) {
        map.set(slug, (map.get(slug) || 0) + 1);
      }
    }
    return map;
  }, [properties]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const rows = properties.filter((p) => {
      if (corridor !== 'all') {
        const matched = matchCorridorSlugs(p.location, p.name);
        if (!matched.includes(corridor)) return false;
      }
      if (tag !== 'all' && (p.tag || '').trim() !== tag) {
        return false;
      }
      if (!q) return true;
      return [p.name, p.location, p.tag, p.rera_number, p.plot_size]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });

    if (sort === 'newest') return rows;

    return [...rows].sort((a, b) => {
      const pa = parsePlotPrice(a.price);
      const pb = parsePlotPrice(b.price);
      if (pa.group !== pb.group) return pa.group - pb.group;
      if (pa.group === 2) return 0;
      return sort === 'price_asc' ? pa.value - pb.value : pb.value - pa.value;
    });
  }, [properties, query, corridor, tag, sort]);

  const hasActiveFilters =
    query.trim() !== '' || corridor !== 'all' || tag !== 'all' || sort !== 'newest';

  const resetFilters = () => {
    setQuery('');
    setCorridor('all');
    setTag('all');
    setSort('newest');
  };

  const waHref =
    `${WA_ORIGIN}/917054133390?text=` +
    encodeURIComponent(
      corridor !== 'all'
        ? `Hi Jaipur PrimeEstate, please share active plot options near ${corridor.replace(/-/g, ' ')} in Jaipur.`
        : 'Hi Jaipur PrimeEstate, I was browsing your active plots list and would like details on available options.'
    );

  return (
    <div className="space-y-8">
      {/* Search, Sort & Filter Toolbar */}
      <section className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-5 space-y-4 shadow-sm">
        <div className="grid md:grid-cols-12 gap-3">
          <div className="relative md:col-span-8">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search plot name, location, JDA/RERA tag, or RERA number..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#FAF8F4] border border-stone-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#D4AF37]/80"
            />
          </div>

          <div className="md:col-span-4">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              aria-label="Sort listings"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-stone-300 text-sm text-slate-900 focus:outline-none focus:border-[#D4AF37]/80"
            >
              <option value="newest">Sort: Newest Listed</option>
              <option value="price_asc">Sort: Price Low to High</option>
              <option value="price_desc">Sort: Price High to Low</option>
            </select>
          </div>
        </div>

        {/* Corridor Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCorridor('all')}
            className={`text-xs px-3 py-1.5 rounded-full border font-medium transition ${
              corridor === 'all'
                ? 'bg-[#D4AF37] border-[#D4AF37] text-[#07090D]'
                : 'bg-[#FAF8F4] border-stone-200 text-slate-700 hover:border-[#D4AF37]/60'
            }`}
          >
            All Corridors ({properties.length})
          </button>
          {CORRIDORS.map((c) => {
            const count = corridorCounts.get(c.slug) || 0;
            return (
              <button
                key={c.slug}
                type="button"
                onClick={() => setCorridor(c.slug)}
                className={`text-xs px-3 py-1.5 rounded-full border font-medium transition ${
                  corridor === c.slug
                    ? 'bg-[#D4AF37] border-[#D4AF37] text-[#07090D]'
                    : 'bg-[#FAF8F4] border-stone-200 text-slate-700 hover:border-[#D4AF37]/60'
                }`}
              >
                {c.name}
                {count > 0 ? ` (${count})` : ''}
              </button>
            );
          })}
        </div>

        {/* Approval Tag Pills & Count */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-200/80">
          <div className="flex flex-wrap items-center gap-2">
            {tags.length > 0 && (
              <>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Approval:
                </span>
                <button
                  type="button"
                  onClick={() => setTag('all')}
                  className={`text-[11px] px-2.5 py-1 rounded-full border font-medium transition ${
                    tag === 'all'
                      ? 'bg-slate-900 border-slate-900 text-white'
                      : 'bg-white border-stone-200 text-slate-700 hover:border-[#D4AF37]/60'
                  }`}
                >
                  All
                </button>
                {tags.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTag(t)}
                    className={`text-[11px] px-2.5 py-1 rounded-full border font-medium transition ${
                      tag === t
                        ? 'bg-slate-900 border-slate-900 text-white'
                        : 'bg-white border-stone-200 text-slate-700 hover:border-[#D4AF37]/60'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </>
            )}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-600">
            <span>
              Showing <strong className="text-slate-900">{filtered.length}</strong> of{' '}
              {properties.length}
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 font-semibold text-[#8C6812] hover:underline"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Cards Grid (CompareButton kept sibling to Links—no nested interactive elements) */}
      {filtered.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((p) => (
            <article
              key={p.id}
              className="group rounded-2xl overflow-hidden border border-stone-200 bg-white hover:border-[#D4AF37]/70 transition flex flex-col shadow-sm"
            >
              <Link href={`/property/${p.slug}`} className="relative block">
                <img
                  src={p.image_url || FALLBACK_PLOT_IMG}
                  alt={p.name}
                  className="w-full h-48 object-cover group-hover:scale-105 transition duration-500"
                />
                <span className="absolute top-3 right-3 rounded-full bg-emerald-50/95 border border-emerald-300 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-800">
                  {p.status || 'Available'}
                </span>
              </Link>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  {p.tag && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#8C6812]">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {p.tag}
                    </span>
                  )}
                  <Link href={`/property/${p.slug}`} className="block">
                    <h2 className="text-lg font-semibold text-slate-900 group-hover:text-[#8C6812] transition line-clamp-2">
                      {p.name}
                    </h2>
                  </Link>
                  <p className="inline-flex items-center gap-1 text-xs text-slate-600">
                    <MapPin className="w-3.5 h-3.5 text-[#9A7418] shrink-0" />
                    <span className="truncate">{p.location || 'Jaipur'}</span>
                  </p>
                </div>

                <div className="space-y-3 pt-3.5 border-t border-stone-200">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-[#8C6812] truncate">
                        {p.price || 'Price on Request'}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {p.plot_size || 'Flexible plot size'}
                        {p.road_width ? ` · ${p.road_width}` : ''}
                      </p>
                    </div>
                    <Link
                      href={`/property/${p.slug}`}
                      className="inline-flex items-center gap-1 font-semibold text-slate-900 hover:text-[#8C6812] shrink-0"
                    >
                      Details
                      <ArrowRight className="w-3.5 h-3.5 text-[#9A7418] group-hover:translate-x-0.5 transition" />
                    </Link>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-stone-100">
                    <CompareButton slug={p.slug} />
                    <Link
                      href={`/property/${p.slug}/brochure`}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 hover:text-[#8C6812] transition"
                    >
                      <FileDown className="w-3.5 h-3.5 text-[#9A7418]" />
                      PDF
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">
            No matching active plots right now
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Try resetting your corridor or search filter, or message Mr. Kedar Kholiya for
            upcoming launches in that belt.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D4AF37] text-[#07090D] text-xs font-semibold hover:bg-[#E5C76B] transition"
            >
              Show All Active Plots
            </button>
          )}
        </div>
      )}

      {/* Corridor & WhatsApp CTA */}
      <div className="rounded-2xl border border-[#D4AF37]/40 bg-white p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-900">
            Need help shortlisting 2–3 plots for a weekend visit?
          </p>
          <p className="text-xs text-slate-600 mt-0.5">
            Compare side-by-side online, calculate all-in registry cost, or book a guided slot.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/visit"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FAF8F4] border border-stone-300 text-xs font-semibold text-slate-900 hover:border-[#D4AF37]/60 transition"
          >
            Book Site Visit
            <ArrowRight className="w-3.5 h-3.5 text-[#9A7418]" />
          </Link>
          <a
            href={waHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#D4AF37] text-[#07090D] text-xs font-semibold hover:bg-[#E5C76B] transition"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            WhatsApp +91 7054133390
          </a>
        </div>
      </div>
    </div>
  );
}