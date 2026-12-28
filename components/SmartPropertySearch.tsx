'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, MapPin, Search, ShieldCheck, Sparkles, X } from 'lucide-react';

export interface PublicPropertyCard {
  id: number;
  slug: string;
  name: string;
  type: string | null;
  price: string | null;
  plot_size: string | null;
  location: string | null;
  tag: string | null;
  road_width: string | null;
  possession: string | null;
  image_url: string | null;
}

const SUGGESTIONS = [
  'Tonk Road JDA plot',
  'Under 25 lakh',
  'Immediate possession',
  '40ft road plot',
  'Gated township',
];

const KNOWN_CORRIDORS = [
  'Tonk Road',
  'Ajmer Road',
  'Ring Road',
  'Kota Highway',
  'Bhilwara Highway',
  'Sirsi Road',
  'Sikar Road',
  'Mahindra SEZ',
];

export default function SmartPropertySearch({
  initialProperties,
}: {
  initialProperties: PublicPropertyCard[];
}) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeQuery, setActiveQuery] = useState('');
  const [selectedCorridor, setSelectedCorridor] = useState('All');
  const [summary, setSummary] = useState('');
  const [poweredBy, setPoweredBy] = useState<'ai' | 'keyword' | null>(null);
  const [matchReasons, setMatchReasons] = useState<Record<number, string> | null>(null);
  const [orderedIds, setOrderedIds] = useState<number[] | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const corridorOptions = useMemo(() => {
    const present = KNOWN_CORRIDORS.filter((corridor) =>
      initialProperties.some((p) =>
        (p.location || '').toLowerCase().includes(corridor.toLowerCase())
      )
    );
    return ['All', ...present];
  }, [initialProperties]);

  const displayedProperties = useMemo(() => {
    let base = initialProperties;
    if (orderedIds) {
      const byId = new Map(initialProperties.map((p) => [p.id, p]));
      base = orderedIds
        .map((id) => byId.get(id))
        .filter((item): item is PublicPropertyCard => Boolean(item));
    }
    if (selectedCorridor !== 'All') {
      base = base.filter((p) =>
        (p.location || '').toLowerCase().includes(selectedCorridor.toLowerCase())
      );
    }
    return base;
  }, [initialProperties, orderedIds, selectedCorridor]);

  const runSearch = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) {
      clearSearch();
      return;
    }

    setQuery(trimmed);
    setSelectedCorridor('All');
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
        setErrorMsg(data.error || 'Search is temporarily unavailable.');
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
    setSelectedCorridor('All');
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
    <section id="properties" className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-[#9A7418] font-semibold">
            <Sparkles className="w-3.5 h-3.5"/>
            AI Discovery Engine
          </p>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 mt-2">
            Verified Live Inventory
          </h2>
        </div>
        <span className="text-xs font-medium px-3 py-1.5 rounded-full border border-stone-200 bg-[#F4F0E8] text-slate-700">
          {displayedProperties.length} {activeQuery || selectedCorridor !== 'All' ? 'Matched' : 'Active'} Listings
        </span>
      </div>

      {/* Futuristic Glass Search Command Bar */}
      <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#F4F0E8] backdrop-blur-xl p-4 sm:p-5 mb-8 shadow-2xl shadow-stone-200/80">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#9A7418] absolute left-4 top-1/2 -translate-y-1/2"/>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='Ask in English or Hinglish: "Tonk Road pe JDA plot under 25 lakh"'
              className="w-full pl-11 pr-10 py-3.5 rounded-xl bg-white border border-stone-200 text-sm text-slate-900 placeholder:text-slate-600 focus:outline-none focus:border-[#D4AF37]/70 transition"
            />
            {query && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-900"
              >
                <X className="w-4 h-4"/>
              </button>
            )}
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#E5C76B] to-[#C49B2A] text-[#07090D] font-semibold text-sm hover:brightness-110 transition disabled:opacity-60 shrink-0"
          >
            <Sparkles className="w-4 h-4"/>
            {loading ? 'Analyzing...' : 'Smart Search'}
          </button>
        </form>

        {/* Smart Intent Chips */}
        <div className="flex flex-wrap items-center gap-2 mt-4">
          <span className="text-[11px] uppercase tracking-wider text-slate-500 mr-1">Prompts:</span>
          {SUGGESTIONS.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => runSearch(chip)}
              className="text-xs px-3 py-1.5 rounded-full bg-[#F1EDE4] border border-stone-200 text-slate-700 hover:border-[#D4AF37]/60 hover:text-[#8C6812] transition"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Corridor Pills (shown dynamically when matches exist) */}
        {corridorOptions.length > 1 && (
          <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-stone-200/70">
            <span className="text-[11px] uppercase tracking-wider text-slate-500 mr-1">Corridor:</span>
            {corridorOptions.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setSelectedCorridor(c)}
                className={`text-xs px-3 py-1 rounded-full transition ${
                  selectedCorridor === c
                    ? 'bg-[#D4AF37]/20 border border-[#D4AF37] text-[#8C6812]'
                    : 'border border-stone-200 text-slate-600 hover:text-slate-900'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        )}

        {errorMsg && <p className="text-xs text-rose-700 mt-3">{errorMsg}</p>}

        {activeQuery && summary && (
          <div className="mt-4 pt-3 border-t border-stone-200 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-800">
              <strong className="text-[#8C6812]">
                {poweredBy === 'ai' ? 'AI Match:' : 'Filter Result:'}
              </strong>{' '}
              {summary}
            </span>
            <button
              type="button"
              onClick={clearSearch}
              className="text-[#9A7418] hover:underline"
            >
              Reset all
            </button>
          </div>
        )}
      </div>

      {/* Property Grid */}
      {displayedProperties.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-[#F7F4EE] p-12 text-center text-slate-600">
          {activeQuery || selectedCorridor !== 'All' ? (
            <>
              No active plots matched this filter.{' '}
              <button onClick={clearSearch} className="text-[#8C6812] underline">
                Show all properties
              </button>
              .
            </>
          ) : (
            <>
              No active listings published yet. Add your first plot inside{' '}
              <Link className="text-[#8C6812] underline" href="/admin">
                /admin
              </Link>
              .
            </>
          )}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedProperties.map((p) => (
            <Link className="group rounded-2xl border border-stone-200 bg-white/90 overflow-hidden hover:border-[#D4AF37]/50 transition duration-300 flex flex-col" href={`/property/${p.slug}`} key={p.id}>
              <div className="relative h-56 bg-[#131922] overflow-hidden">
                <img
                  src={
                    p.image_url ||
                    'https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=900&q=80'
                  }
                  alt={p.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D1117] via-transparent to-black/30" />
                {p.tag && (
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-[#FAF8F4]/90 backdrop-blur border border-[#D4AF37]/40 px-2.5 py-1 text-[11px] font-medium text-[#8C6812]">
                    <ShieldCheck className="w-3 h-3"/>
                    {p.tag}
                  </span>
                )}
                <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 backdrop-blur border border-emerald-300 px-2.5 py-1 text-[10px] uppercase tracking-wider font-semibold text-emerald-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col">
                <h3 className="text-lg font-semibold text-slate-900 group-hover:text-[#8C6812] transition">
                  {p.name}
                </h3>
                <p className="inline-flex items-center gap-1.5 text-xs text-slate-600 mt-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#9A7418]/80 shrink-0"/>
                  <span className="truncate">{p.location || 'Jaipur'}</span>
                </p>

                {matchReasons && matchReasons[p.id] && (
                  <p className="mt-3 text-[11px] bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#8C6812] px-2.5 py-1.5 rounded-lg">
                    AI Fit: {matchReasons[p.id]}
                  </p>
                )}

                <div className="grid grid-cols-2 gap-2 mt-4 text-[11px]">
                  <div className="rounded-lg bg-[#F4F0E8] border border-stone-200/70 px-2.5 py-2">
                    <span className="block text-slate-500">Plot Size</span>
                    <span className="text-slate-800 font-medium">{p.plot_size || p.type || 'Flexible'}</span>
                  </div>
                  <div className="rounded-lg bg-[#F4F0E8] border border-stone-200/70 px-2.5 py-2">
                    <span className="block text-slate-500">Road / Status</span>
                    <span className="text-slate-800 font-medium">
                      {p.road_width || p.possession || 'Immediate'}
                    </span>
                  </div>
                </div>

                <div className="mt-auto pt-4 border-t border-stone-200 flex items-center justify-between gap-2 mt-5">
                  <div>
                    <span className="block text-[10px] uppercase tracking-wider text-slate-500">Price</span>
                    <span className="text-base font-semibold text-slate-900">
                      {p.price || 'On Request'}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#8C6812] group-hover:translate-x-0.5 transition">
                    View Blueprint <ArrowRight className="w-3.5 h-3.5"/>
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}