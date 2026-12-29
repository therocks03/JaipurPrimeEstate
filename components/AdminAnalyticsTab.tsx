'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { BarChart3, ExternalLink, RefreshCw, Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

interface SiteEventRow {
  id: number;
  event_type: string;
  path: string;
  property_slug: string | null;
  corridor_slug: string | null;
  created_at: string;
}

export default function AdminAnalyticsTab() {
  const supabase = useMemo(() => createClient(), []);
  const [events, setEvents] = useState<SiteEventRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [clearing, setClearing] = useState(false);

  const loadEvents = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');

    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 30);

    const { data, error } = await supabase
      .from('site_events')
      .select('id, event_type, path, property_slug, corridor_slug, created_at')
      .gte('created_at', cutoff.toISOString())
      .order('created_at', { ascending: false })
      .limit(2000);

    if (error) {
      setErrorMsg(
        /site_events|does not exist|schema cache/i.test(error.message)
          ? 'The site_events table is not set up yet. Run Step 1 SQL in Supabase SQL Editor, then click Refresh.'
          : error.message
      );
      setEvents([]);
    } else {
      setEvents((data || []) as SiteEventRow[]);
    }

    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    queueMicrotask(() => {
      void loadEvents();
    });
  }, [loadEvents]);

  const handleClearOldEvents = async () => {
    if (!window.confirm('Delete analytics events older than 30 days?')) return;
    setClearing(true);
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - 30);

    const { error } = await supabase
      .from('site_events')
      .delete()
      .lt('created_at', cutoff.toISOString());

    setClearing(false);
    if (error) {
      setErrorMsg(`Cleanup failed: ${error.message}`);
      return;
    }
    void loadEvents();
  };

  const counts = useMemo(() => {
    const map = {
      property_view: 0,
      brochure_view: 0,
      corridor_view: 0,
      calculator_view: 0,
      compare_view: 0,
    };
    for (const ev of events) {
      if (ev.event_type in map) {
        map[ev.event_type as keyof typeof map] += 1;
      }
    }
    return map;
  }, [events]);

  const topPlots = useMemo(() => {
    const tally = new Map<string, { views: number; brochures: number }>();
    for (const ev of events) {
      if (!ev.property_slug) continue;
      const entry = tally.get(ev.property_slug) || { views: 0, brochures: 0 };
      if (ev.event_type === 'property_view') entry.views += 1;
      if (ev.event_type === 'brochure_view') entry.brochures += 1;
      tally.set(ev.property_slug, entry);
    }
    return Array.from(tally.entries())
      .map(([slug, stat]) => ({ slug, ...stat, total: stat.views + stat.brochures }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 10);
  }, [events]);

  const topCorridors = useMemo(() => {
    const tally = new Map<string, number>();
    for (const ev of events) {
      if (ev.event_type !== 'corridor_view' || !ev.corridor_slug) continue;
      tally.set(ev.corridor_slug, (tally.get(ev.corridor_slug) || 0) + 1);
    }
    return Array.from(tally.entries())
      .map(([slug, views]) => ({ slug, views }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 8);
  }, [events]);

  const maxPlotTotal = topPlots[0]?.total || 1;
  const maxCorridorViews = topCorridors[0]?.views || 1;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-stone-200 bg-white p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 inline-flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-[#9A7418]" />
            Last 30 Days Funnel Analytics
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Anonymous, cookie-free page metrics across your key buyer pages (capped at newest 2,000 events).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => void loadEvents()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FAF8F4] border border-stone-300 text-xs font-semibold text-slate-800 hover:border-[#D4AF37]/70 transition disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            type="button"
            disabled={clearing}
            onClick={() => void handleClearOldEvents()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-300 text-xs font-semibold text-rose-700 hover:bg-rose-50 transition disabled:opacity-60"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {clearing ? 'Cleaning...' : 'Prune >30d'}
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <span className="text-[11px] uppercase tracking-wider text-slate-500">Total Events</span>
          <p className="text-2xl font-semibold text-slate-900 mt-1">{events.length}</p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <span className="text-[11px] uppercase tracking-wider text-slate-500">Plot Views</span>
          <p className="text-2xl font-semibold text-[#8C6812] mt-1">{counts.property_view}</p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <span className="text-[11px] uppercase tracking-wider text-slate-500">Brochures</span>
          <p className="text-2xl font-semibold text-emerald-700 mt-1">{counts.brochure_view}</p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <span className="text-[11px] uppercase tracking-wider text-slate-500">Corridors</span>
          <p className="text-2xl font-semibold text-sky-700 mt-1">{counts.corridor_view}</p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-4">
          <span className="text-[11px] uppercase tracking-wider text-slate-500">Calc + Compare</span>
          <p className="text-2xl font-semibold text-slate-800 mt-1">
            {counts.calculator_view + counts.compare_view}
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-stone-200 bg-white p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900">Top Viewed Plots (30d)</h3>
          {loading ? (
            <p className="text-xs text-slate-500">Loading events...</p>
          ) : topPlots.length === 0 ? (
            <p className="text-xs text-slate-500">
              No plot views recorded yet. Open a live /property/[slug] page after deploying to verify tracking.
            </p>
          ) : (
            <div className="space-y-3">
              {topPlots.map((row) => (
                <div key={row.slug} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <Link
                      href={`/property/${row.slug}`}
                      className="inline-flex items-center gap-1 font-medium text-slate-900 hover:text-[#8C6812] truncate"
                    >
                      <span className="truncate">{row.slug}</span>
                      <ExternalLink className="w-3 h-3 shrink-0 text-slate-400" />
                    </Link>
                    <span className="text-slate-600 shrink-0">
                      {row.views} view{row.views === 1 ? '' : 's'}
                      {row.brochures > 0 ? ` · ${row.brochures} PDF` : ''}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-stone-200/80 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#E5C76B] to-[#C49B2A]"
                      style={{ width: `${Math.max(6, Math.round((row.total / maxPlotTotal) * 100))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-stone-200 bg-white p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900">Top Explored Corridors (30d)</h3>
          {loading ? (
            <p className="text-xs text-slate-500">Loading events...</p>
          ) : topCorridors.length === 0 ? (
            <p className="text-xs text-slate-500">
              No corridor hub visits recorded yet. Open a /plots/[corridor] page after deploying to verify tracking.
            </p>
          ) : (
            <div className="space-y-3">
              {topCorridors.map((row) => (
                <div key={row.slug} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <Link
                      href={`/plots/${row.slug}`}
                      className="inline-flex items-center gap-1 font-medium text-slate-900 hover:text-[#8C6812] truncate"
                    >
                      <span className="truncate">{row.slug}</span>
                      <ExternalLink className="w-3 h-3 shrink-0 text-slate-400" />
                    </Link>
                    <span className="text-slate-600 shrink-0">
                      {row.views} visit{row.views === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-stone-200/80 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#D4AF37]"
                      style={{ width: `${Math.max(6, Math.round((row.views / maxCorridorViews) * 100))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}