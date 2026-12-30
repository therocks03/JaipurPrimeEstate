'use client';

import SmartImage from '@/components/SmartImage';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowRight,
  Check,
  FileDown,
  Link2,
  MessageCircle,
  Plus,
  Scale,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import {
  COMPARE_EVENT,
  MAX_COMPARE,
  readShortlist,
  removeFromShortlist,
  toggleShortlist,
  writeShortlist,
} from '@/lib/compare';

const SITE_URL = 'ht' + 'tps://www.jaipurprimeestate.com';
const WA_ORIGIN = 'ht' + 'tps://wa.me';
const FALLBACK_PLOT_IMG =
  'ht' + 'tps://images.unsplash.com/photo-1582407947304-fd86f028f716?w=800&q=80';

interface CompareProperty {
  id: number;
  slug: string;
  name: string;
  type: string | null;
  status: string | null;
  price: string | null;
  plot_size: string | null;
  location: string | null;
  tag: string | null;
  rera_number: string | null;
  road_width: string | null;
  possession: string | null;
  image_url: string | null;
  amenities: string[] | null;
}

export default function CompareClient() {
  const supabase = useMemo(() => createClient(), []);
  const searchParams = useSearchParams();
  const plotsParam = searchParams.get('plots') || '';

  const [allProperties, setAllProperties] = useState<CompareProperty[]>([]);
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedLink, setCopiedLink] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;

    const urlSlugs = plotsParam
      ? Array.from(
          new Set(
            plotsParam
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          )
        ).slice(0, MAX_COMPARE)
      : [];

    async function load() {
      const { data } = await supabase
        .from('properties')
        .select(
          'id, slug, name, type, status, price, plot_size, location, tag, rera_number, road_width, possession, image_url, amenities'
        )
        .order('created_at', { ascending: false });

      if (!active) return;
      const rows = (data || []) as CompareProperty[];
      setAllProperties(rows);
      setSelectedSlugs(urlSlugs.length > 0 ? urlSlugs : readShortlist());
      setLoading(false);
    }

    load();

    const syncFromStorage = () => {
      if (!plotsParam) {
        setSelectedSlugs(readShortlist());
      }
    };
    window.addEventListener(COMPARE_EVENT, syncFromStorage);
    window.addEventListener('storage', syncFromStorage);
    return () => {
      active = false;
      window.removeEventListener(COMPARE_EVENT, syncFromStorage);
      window.removeEventListener('storage', syncFromStorage);
    };
  }, [supabase, plotsParam]);

  const bySlug = useMemo(
    () => new Map(allProperties.map((p) => [p.slug, p])),
    [allProperties]
  );

  const selectedProperties = selectedSlugs
    .map((slug) => bySlug.get(slug))
    .filter((p): p is CompareProperty => Boolean(p));

  const availableToAdd = allProperties.filter(
    (p) => p.status !== 'Sold' && !selectedSlugs.includes(p.slug)
  );

  const shareUrl = useMemo(() => {
    const origin = typeof window !== 'undefined' ? window.location.origin : SITE_URL;
    if (selectedProperties.length === 0) return `${origin}/compare`;
    const list = selectedProperties.map((p) => p.slug).join(',');
    return `${origin}/compare?plots=${encodeURIComponent(list)}`;
  }, [selectedProperties]);

  const waHref = useMemo(() => {
    const lines = [
      'Hi Mr. Kedar Kholiya, I shortlisted these Jaipur PrimeEstate plots to compare:',
      ...selectedProperties.map(
        (p, i) =>
          `${i + 1}. ${p.name} (${p.location || 'Jaipur'}) — ${p.price || 'Price on Request'} · ${p.plot_size || 'Flexible size'}`
      ),
      `Comparison Link: ${shareUrl}`,
      'Please share availability and site visit options.',
    ];
    return `${WA_ORIGIN}/917054133390?text=${encodeURIComponent(lines.join('\n'))}`;
  }, [selectedProperties, shareUrl]);

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setNotice('Could not copy automatically—copy the browser URL.');
    }
  };

  const handleAdd = (slug: string) => {
    if (plotsParam) {
      if (selectedSlugs.includes(slug)) return;
      if (selectedSlugs.length >= MAX_COMPARE) {
        setNotice(`You can compare up to ${MAX_COMPARE} plots side-by-side.`);
        setTimeout(() => setNotice(''), 3000);
        return;
      }
      const next = writeShortlist([...selectedSlugs, slug]);
      setSelectedSlugs(next);
      return;
    }

    const res = toggleShortlist(slug);
    if (res.limitReached) {
      setNotice(`You can compare up to ${MAX_COMPARE} plots side-by-side.`);
      setTimeout(() => setNotice(''), 3000);
      return;
    }
    setSelectedSlugs(res.slugs);
  };

  const handleRemove = (slug: string) => {
    if (plotsParam) {
      const next = writeShortlist(selectedSlugs.filter((s) => s !== slug));
      setSelectedSlugs(next);
      return;
    }
    setSelectedSlugs(removeFromShortlist(slug));
  };

  const handleClear = () => {
    writeShortlist([]);
    setSelectedSlugs([]);
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-64 rounded-2xl border border-stone-200 bg-white animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Action Toolbar */}
      <div className="rounded-2xl border border-stone-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-700">
          <Scale className="w-4 h-4 text-[#9A7418]" />
          <span>
            <strong className="text-slate-900">{selectedProperties.length}</strong> of{' '}
            {MAX_COMPARE} plots selected
          </span>
          {notice && <span className="text-rose-700 font-medium ml-2">{notice}</span>}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selectedProperties.length > 0 && (
            <>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF8F4] border border-stone-300 text-xs font-semibold text-slate-800 hover:border-[#D4AF37]/70 transition"
              >
                {copiedLink ? (
                  <Check className="w-3.5 h-3.5 text-emerald-700" />
                ) : (
                  <Link2 className="w-3.5 h-3.5" />
                )}
                {copiedLink ? 'Link Copied' : 'Copy Share Link'}
              </button>

              <a
                href={waHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-300 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Send Shortlist on WhatsApp
              </a>

              <button
                type="button"
                onClick={handleClear}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-rose-300 text-xs font-semibold text-rose-700 hover:bg-rose-50 transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear
              </button>
            </>
          )}
        </div>
      </div>

      {/* Comparison Matrix */}
      {selectedProperties.length > 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-stone-200 bg-[#FAF8F4]">
                  <th className="p-4 w-44 text-[11px] uppercase tracking-wider text-slate-500 font-semibold align-top">
                    Specification
                  </th>
                  {selectedProperties.map((p) => (
                    <th key={p.slug} className="p-4 align-top min-w-[210px] border-l border-stone-200">
                      <div className="space-y-2.5">
                        <div className="relative w-full h-32 rounded-xl overflow-hidden border border-stone-200">
                          <SmartImage
                            src={p.image_url || FALLBACK_PLOT_IMG}
                            alt={p.name}
                            sizes="220px"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemove(p.slug)}
                            aria-label={`Remove ${p.name}`}
                            className="absolute top-2 right-2 z-10 p-1 rounded-lg bg-black/70 text-white hover:bg-rose-600 transition"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div>
                          <Link
                            href={`/property/${p.slug}`}
                            className="text-sm font-semibold text-slate-900 hover:text-[#8C6812] transition line-clamp-2"
                          >
                            {p.name}
                          </Link>
                          <p className="text-xs text-slate-600 font-normal mt-0.5">
                            {p.location || 'Jaipur'}
                          </p>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 text-xs">
                <tr>
                  <td className="p-4 font-semibold text-slate-600 bg-[#FAF8F4]">Price</td>
                  {selectedProperties.map((p) => (
                    <td key={p.slug} className="p-4 font-semibold text-[#8C6812] border-l border-stone-200">
                      {p.price || 'On Request'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-600 bg-[#FAF8F4]">Plot Size</td>
                  {selectedProperties.map((p) => (
                    <td key={p.slug} className="p-4 text-slate-900 border-l border-stone-200">
                      {p.plot_size || 'Flexible'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-600 bg-[#FAF8F4]">Approval / Tag</td>
                  {selectedProperties.map((p) => (
                    <td key={p.slug} className="p-4 text-slate-900 border-l border-stone-200">
                      {p.tag ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#8C6812] font-medium">
                          <ShieldCheck className="w-3 h-3" />
                          {p.tag}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-600 bg-[#FAF8F4]">Road Width</td>
                  {selectedProperties.map((p) => (
                    <td key={p.slug} className="p-4 text-slate-800 border-l border-stone-200">
                      {p.road_width || 'Standard'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-600 bg-[#FAF8F4]">Possession</td>
                  {selectedProperties.map((p) => (
                    <td key={p.slug} className="p-4 text-slate-800 border-l border-stone-200">
                      {p.possession || 'Immediate'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-600 bg-[#FAF8F4]">Property Type</td>
                  {selectedProperties.map((p) => (
                    <td key={p.slug} className="p-4 text-slate-800 border-l border-stone-200">
                      {p.type || 'Residential Plot'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-600 bg-[#FAF8F4]">Status</td>
                  {selectedProperties.map((p) => (
                    <td key={p.slug} className="p-4 border-l border-stone-200">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-800 font-semibold">
                        {p.status || 'Available'}
                      </span>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-600 bg-[#FAF8F4]">RERA Number</td>
                  {selectedProperties.map((p) => (
                    <td key={p.slug} className="p-4 text-slate-700 border-l border-stone-200 break-all">
                      {p.rera_number || 'Share on request'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-600 bg-[#FAF8F4] align-top">
                    Amenities
                  </td>
                  {selectedProperties.map((p) => {
                    const list = Array.isArray(p.amenities) ? p.amenities.filter(Boolean) : [];
                    return (
                      <td key={p.slug} className="p-4 text-slate-700 border-l border-stone-200 align-top">
                        {list.length > 0 ? (
                          <span>
                            {list.slice(0, 5).join(', ')}
                            {list.length > 5 ? ` (+${list.length - 5} more)` : ''}
                          </span>
                        ) : (
                          '—'
                        )}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="p-4 font-semibold text-slate-600 bg-[#FAF8F4]">Quick Actions</td>
                  {selectedProperties.map((p) => (
                    <td key={p.slug} className="p-4 border-l border-stone-200">
                      <div className="flex flex-wrap gap-2">
                        <Link
                          href={`/property/${p.slug}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#D4AF37] text-[#07090D] font-semibold hover:bg-[#E5C76B] transition"
                        >
                          Blueprint
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                        <Link
                          href={`/property/${p.slug}/brochure`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-stone-300 text-slate-800 font-semibold hover:border-[#D4AF37]/70 transition"
                        >
                          <FileDown className="w-3 h-3" />
                          PDF
                        </Link>
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <p className="px-4 py-3 border-t border-stone-200 bg-[#FAF8F4] text-[11px] text-slate-500">
            Confirm final pricing, PLC, plot availability, and applicable stamp duty directly with
            Mr. Kedar Kholiya (+91 7054133390) before booking.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center space-y-2">
          <Scale className="w-7 h-7 text-[#9A7418] mx-auto" />
          <h2 className="text-base font-semibold text-slate-900">
            Pick up to {MAX_COMPARE} plots to compare side-by-side
          </h2>
          <p className="text-xs text-slate-600 max-w-md mx-auto">
            Select active Jaipur listings below to inspect prices, road widths, approvals, and
            amenities in one clean table—and share the shortlist link directly on WhatsApp.
          </p>
        </div>
      )}

      {/* Picker Grid for Adding More Plots */}
      {availableToAdd.length > 0 && selectedProperties.length < MAX_COMPARE && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">
            {selectedProperties.length > 0 ? 'Add Another Plot' : 'Active Jaipur Plots'}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableToAdd.map((p) => (
              <div
                key={p.slug}
                className="rounded-2xl border border-stone-200 bg-white p-4 flex flex-col justify-between gap-3 hover:border-[#D4AF37]/60 transition"
              >
                <div className="flex gap-3">
                  <div className="relative w-20 h-16 rounded-xl overflow-hidden border border-stone-200 shrink-0">
                    <SmartImage
                      src={p.image_url || FALLBACK_PLOT_IMG}
                      alt={p.name}
                      sizes="80px"
                    />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-slate-900 truncate">{p.name}</h3>
                    <p className="text-xs text-slate-600 truncate">{p.location || 'Jaipur'}</p>
                    <p className="text-xs font-semibold text-[#8C6812] mt-1">
                      {p.price || 'On Request'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-stone-200">
                  <span className="text-[11px] text-slate-500">{p.plot_size || 'Flexible'}</span>
                  <button
                    type="button"
                    onClick={() => handleAdd(p.slug)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/50 text-[#8C6812] text-xs font-semibold hover:bg-[#D4AF37] hover:text-[#07090D] transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}