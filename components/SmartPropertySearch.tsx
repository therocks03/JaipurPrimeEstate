'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, Sparkles, X } from 'lucide-react';

export interface PublicPropertyCard {
  id: number;
  slug: string;
  name: string;
  type: string | null;
  price: string | null;
  plot_size: string | null;
  location: string | null;
  tag: string | null;
  image_url: string | null;
}

const SUGGESTIONS = [
  'Tonk Road JDA plot',
  'Under 25 lakh',
  'Immediate possession',
  '40ft road residential plot',
];

export default function SmartPropertySearch({
  initialProperties,
}: {
  initialProperties: PublicPropertyCard[];
}) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeQuery, setActiveQuery] = useState('');
  const [summary, setSummary] = useState('');
  const [poweredBy, setPoweredBy] = useState<'ai' | 'keyword' | null>(null);
  const [matchReasons, setMatchReasons] = useState<Record<number, string> | null>(null);
  const [orderedIds, setOrderedIds] = useState<number[] | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const displayedProperties = useMemo(() => {
    if (!orderedIds) return initialProperties;
    const byId = new Map(initialProperties.map((p) => [p.id, p]));
    return orderedIds
      .map((id) => byId.get(id))
      .filter((item): item is PublicPropertyCard => Boolean(item));
  }, [initialProperties, orderedIds]);

  const runSearch = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) {
      clearSearch();
      return;
    }

    setQuery(trimmed);
    setLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'smart_search', query: trimmed }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not run search right now.');
        setLoading(false);
        return;
      }

      const reasons: Record<number, string> = {};
      const ids: number[] = [];
      for (const m of Array.isArray(data.matches) ? data.matches : []) {
        if (typeof m.id === 'number') {
          ids.push(m.id);
          reasons[m.id] = String(m.reason || '');
        }
      }

      setActiveQuery(trimmed);
      setOrderedIds(ids);
      setMatchReasons(reasons);
      setSummary(String(data.summary || ''));
      setPoweredBy(data.poweredBy === 'ai' ? 'ai' : 'keyword');
    } catch {
      setErrorMsg('Network error while searching.');
    } finally {
      setLoading(false);
    }
  };

  const clearSearch = () => {
    setQuery('');
    setActiveQuery('');
    setOrderedIds(null);
    setMatchReasons(null);
    setSummary('');
    setPoweredBy(null);
    setErrorMsg('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };

  return (
    <section id="properties" className="max-w-6xl mx-auto px-4 py-16">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#A07830] font-semibold">Live Inventory</p>
          <h2 className="text-3xl font-serif text-[#1A1208] mt-1">Featured Properties</h2>
        </div>
        <span className="text-sm text-[#7A6A50]">
          {displayedProperties.length} {activeQuery ? 'Matched' : 'Available'}
        </span>
      </div>

      {/* Smart Search Bar + Quick Chips */}
      <div className="bg-white border border-[#e8dfc8] rounded-lg p-4 shadow-sm mb-8">
        <form onSubmit={handleSubmit} className="flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-[#7A6A50] absolute left-3 top-1/2 -translate-y-1/2"/>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Try: "JDA plot on Tonk Road under 25 lakh" or "40ft road plot"'
              className="w-full pl-9 pr-9 py-2.5 border border-[#e8dfc8] rounded text-sm text-[#1A1208] focus:outline-none focus:border-[#C9A84C]"
            />
            {query && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7A6A50] hover:text-[#1A1208]"
              >
                <X className="w-4 h-4"/>
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 bg-[#1A1208] text-[#C9A84C] px-5 py-2.5 rounded text-sm font-semibold hover:bg-[#3A2E1E] transition disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4"/>
            {loading ? 'Searching...' : 'Smart Search'}
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 mt-3">
          <span className="text-xs text-[#7A6A50]">Try:</span>
          {SUGGESTIONS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => runSearch(chip)}
              className="text-xs px-2.5 py-1 rounded bg-[#FAF6EE] border border-[#e8dfc8] text-[#3A2E1E] hover:border-[#C9A84C] transition"
            >
              {chip}
            </button>
          ))}
        </div>

        {errorMsg && <p className="text-xs text-red-600 mt-3">{errorMsg}</p>}

        {activeQuery && summary && (
          <div className="mt-3 pt-3 border-t border-[#F0E8D6] flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#3A2E1E]">
              <strong>{poweredBy === 'ai' ? 'AI Match:' : 'Search:'}</strong> {summary}
            </span>
            <button
              type="button"
              onClick={clearSearch}
              className="underline text-[#A07830] hover:text-[#1A1208]"
            >
              Reset filters
            </button>
          </div>
        )}
      </div>

      {/* Property Grid */}
      {displayedProperties.length === 0 ? (
        <div className="bg-white border border-[#e8dfc8] rounded p-10 text-center text-[#7A6A50]">
          {activeQuery ? (
            <>
              No properties matched &ldquo;{activeQuery}&rdquo;.{' '}
              <button onClick={clearSearch} className="underline text-[#A07830]">
                Show all listings
              </button>
              .
            </>
          ) : (
            <>
              No properties listed yet. Add your first listing from{' '}
              <Link className="underline text-[#A07830]" href="/admin">
                /admin
              </Link>
              .
            </>
          )}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedProperties.map((p) => (
            <Link className="group bg-white border border-[#e8dfc8] rounded overflow-hidden shadow-sm hover:shadow-md transition flex flex-col" href={`/property/${p.slug}`} key={p.id}>
              <div className="relative h-52 bg-[#F0E8D6] overflow-hidden">
                <img
                  src={p.image_url || '[https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=800&q=80](https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=800&q=80)'}
                  alt={p.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
                {p.tag && (
                  <span className="absolute top-3 left-3 bg-[#1A1208]/85 text-[#C9A84C] text-xs font-semibold px-2.5 py-1 rounded">
                    {p.tag}
                  </span>
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <h3 className="text-lg font-semibold text-[#1A1208] group-hover:text-[#A07830] transition">
                  {p.name}
                </h3>
                <p className="text-sm text-[#7A6A50] mt-1">{p.location}</p>
                {matchReasons && matchReasons[p.id] && (
                  <p className="mt-2 text-xs bg-[#FAF6EE] border border-[#e8dfc8] text-[#A07830] px-2.5 py-1 rounded">
                    {matchReasons[p.id]}
                  </p>
                )}
                <div className="mt-auto pt-4 border-t border-[#F0E8D6] flex items-center justify-between text-sm">
                  <span className="font-bold text-[#1A1208]">{p.price || 'Price on Request'}</span>
                  <span className="text-xs text-[#7A6A50]">{p.plot_size || p.type}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
