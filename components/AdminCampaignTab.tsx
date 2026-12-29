'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  Copy,
  ExternalLink,
  Link2,
  Megaphone,
  MessageCircle,
  TrendingUp,
} from 'lucide-react';
import { CORRIDORS } from '@/lib/corridors';

const SITE_URL = 'ht' + 'tps://www.jaipurprimeestate.com';
const WA_ORIGIN = 'ht' + 'tps://wa.me';

interface CampaignPropertyRef {
  slug: string;
  name: string;
  location: string | null;
  price: string | null;
  status: string | null;
}

interface CampaignLeadRef {
  id: number;
  source: string | null;
  status: string | null;
}

const CHANNELS = [
  { key: 'whatsapp', label: 'WhatsApp Broadcast', medium: 'broadcast' },
  { key: 'facebook', label: 'Facebook Post / Group', medium: 'social' },
  { key: 'instagram', label: 'Instagram Bio / Reel', medium: 'bio' },
  { key: 'google_business', label: 'Google Business Profile', medium: 'local' },
  { key: 'print_standee', label: 'Pamphlet / Flex / QR', medium: 'offline' },
  { key: 'youtube', label: 'YouTube Description', medium: 'video' },
] as const;

function slugifyTag(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36);
}

export default function AdminCampaignTab({
  properties,
  leads,
}: {
  properties: CampaignPropertyRef[];
  leads: CampaignLeadRef[];
}) {
  const [targetPath, setTargetPath] = useState('/visit');
  const [channelKey, setChannelKey] = useState<string>('whatsapp');
  const [campaignTag, setCampaignTag] = useState('jan-2027-jaipur');
  const [headline, setHeadline] = useState('Verified JDA & RERA Approved Plots — Jaipur');
  const [copiedKey, setCopiedKey] = useState('');

  const selectedChannel =
    CHANNELS.find((c) => c.key === channelKey) || CHANNELS[0];

  const trackedUrl = useMemo(() => {
    const cleanCampaign = slugifyTag(campaignTag) || 'general';
    const params = new URLSearchParams({
      utm_source: selectedChannel.key,
      utm_medium: selectedChannel.medium,
      utm_campaign: cleanCampaign,
    });
    return `${SITE_URL}${targetPath}?${params.toString()}`;
  }, [targetPath, selectedChannel, campaignTag]);

  const broadcastText = useMemo(() => {
    const matchedProp = properties.find((p) => targetPath === `/property/${p.slug}`);
    const titleLine = matchedProp ? matchedProp.name : headline.trim() || 'Jaipur PrimeEstate Plots';
    const metaLine = matchedProp
      ? [matchedProp.location, matchedProp.price].filter(Boolean).join(' · ')
      : 'Tonk Road · Ajmer Road · Ring Road · Jagatpura · Pratap Nagar';

    return [
      `*${titleLine}*`,
      metaLine,
      '',
      'Approved layouts, clear site walkthrough & registry cost clarity ke saath direct site visit book karein:',
      trackedUrl,
      '',
      'Direct Call / WhatsApp: Mr. Kedar Kholiya (+91 7054133390)',
    ].join('\n');
  }, [properties, targetPath, headline, trackedUrl]);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 2000);
    } catch {
      setCopiedKey('');
    }
  };

  // Group lead attribution cleanly from existing public.leads.source values
  const attribution = useMemo(() => {
    const entryCounts = new Map<string, number>();
    const utmCounts = new Map<string, number>();

    for (const l of leads) {
      const raw = (l.source || 'website').trim();
      const parts = raw.split('|').map((s) => s.trim());
      const entry = parts[0] || 'website';
      entryCounts.set(entry, (entryCounts.get(entry) || 0) + 1);

      const utmPart = parts.find((p) => p.startsWith('utm:'));
      if (utmPart) {
        const key = utmPart.replace(/^utm:/, '').trim() || 'unknown';
        utmCounts.set(key, (utmCounts.get(key) || 0) + 1);
      }
    }

    const toSorted = (m: Map<string, number>) =>
      Array.from(m.entries())
        .map(([label, count]) => ({ label, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

    return {
      entries: toSorted(entryCounts),
      utms: toSorted(utmCounts),
    };
  }, [leads]);

  const maxEntry = attribution.entries[0]?.count || 1;
  const maxUtm = attribution.utms[0]?.count || 1;

  const activeProperties = properties.filter((p) => p.status !== 'Sold');

  return (
    <div className="space-y-6">
      {/* UTM Campaign Link & WhatsApp Broadcast Builder */}
      <section className="rounded-2xl border border-stone-200 bg-white p-6 space-y-5 shadow-sm">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 inline-flex items-center gap-2">
            <Megaphone className="w-4 h-4 text-[#9A7418]" />
            UTM Campaign Link &amp; WhatsApp Broadcast Builder
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Share tracked links in Facebook posts, Instagram bios, WhatsApp Broadcasts, or Google
            Business Profile so incoming leads reveal which campaign brought them in.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Landing Page
            </label>
            <select
              value={targetPath}
              onChange={(e) => setTargetPath(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-stone-300 text-sm text-slate-900 focus:outline-none focus:border-[#D4AF37]/80"
            >
              <option value="/visit">Book Site Visit (/visit)</option>
              <option value="/">Homepage (/)</option>
              <option value="/property">All Active Plots (/property)</option>
              <option value="/plots">Corridor Directory (/plots)</option>
              <option value="/calculator">Plot Cost Calculator (/calculator)</option>
              <option value="/compare">Plot Compare Tool (/compare)</option>
              <option value="/blog">Buyer Guides (/blog)</option>
              <optgroup label="Jaipur Corridors">
                {CORRIDORS.map((c) => (
                  <option key={c.slug} value={`/plots/${c.slug}`}>
                    {c.name} (/plots/{c.slug})
                  </option>
                ))}
              </optgroup>
              {activeProperties.length > 0 && (
                <optgroup label="Active Plots">
                  {activeProperties.map((p) => (
                    <option key={p.slug} value={`/property/${p.slug}`}>
                      {p.name}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Channel
            </label>
            <select
              value={channelKey}
              onChange={(e) => setChannelKey(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-stone-300 text-sm text-slate-900 focus:outline-none focus:border-[#D4AF37]/80"
            >
              {CHANNELS.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Campaign Tag
            </label>
            <input
              type="text"
              value={campaignTag}
              onChange={(e) => setCampaignTag(e.target.value)}
              placeholder="e.g., jan-2027-tonk"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-stone-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#D4AF37]/80"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Broadcast Headline (used when not targeting a single plot)
          </label>
          <input
            type="text"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-stone-300 text-sm text-slate-900 focus:outline-none focus:border-[#D4AF37]/80"
          />
        </div>

        {/* Tracked URL Output */}
        <div className="rounded-xl border border-[#D4AF37]/40 bg-[#FAF8F4] p-4 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C6812]">
              <Link2 className="w-3.5 h-3.5" />
              Tracked Campaign URL
            </span>
            <button
              type="button"
              onClick={() => void handleCopy('url', trackedUrl)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-stone-300 text-xs font-semibold text-slate-800 hover:border-[#D4AF37]/70 transition"
            >
              {copiedKey === 'url' ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === 'url' ? 'Copied' : 'Copy URL'}
            </button>
          </div>
          <p className="text-xs text-slate-800 break-all font-mono">{trackedUrl}</p>
        </div>

        {/* Hinglish Broadcast Box */}
        <div className="rounded-xl border border-stone-200 bg-[#FAF8F4] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-900">
              Ready-to-Paste WhatsApp Broadcast (Hinglish)
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleCopy('msg', broadcastText)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-stone-300 text-xs font-semibold text-slate-800 hover:border-[#D4AF37]/70 transition"
              >
                {copiedKey === 'msg' ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedKey === 'msg' ? 'Copied' : 'Copy Message'}
              </button>
              <a
                href={`${WA_ORIGIN}/?text=${encodeURIComponent(broadcastText)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-300 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Open in WhatsApp
              </a>
            </div>
          </div>
          <p className="text-xs text-slate-700 whitespace-pre-line leading-relaxed">
            {broadcastText}
          </p>
        </div>
      </section>

      {/* Attribution Breakdown */}
      <div className="grid lg:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-stone-200 bg-white p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900 inline-flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-[#9A7418]" />
            Leads by Entry Point ({leads.length})
          </h3>
          {attribution.entries.length === 0 ? (
            <p className="text-xs text-slate-500">
              No leads recorded yet. Enquiries from /visit, AI Advisor, and plot pages will break
              down here automatically.
            </p>
          ) : (
            <div className="space-y-3">
              {attribution.entries.map((row) => (
                <div key={row.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-medium text-slate-900 truncate">{row.label}</span>
                    <span className="text-slate-600 shrink-0">
                      {row.count} lead{row.count === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-stone-200/80 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#E5C76B] to-[#C49B2A]"
                      style={{
                        width: `${Math.max(8, Math.round((row.count / maxEntry) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-stone-200 bg-white p-5 space-y-4">
          <h3 className="text-sm font-semibold text-slate-900">
            UTM Campaign Attribution
          </h3>
          {attribution.utms.length === 0 ? (
            <p className="text-xs text-slate-500 leading-relaxed">
              No UTM-attributed leads yet. Start sharing links generated above on WhatsApp,
              Facebook, Instagram, or Google Business Profile to track which channel drives inquiries.
            </p>
          ) : (
            <div className="space-y-3">
              {attribution.utms.map((row) => (
                <div key={row.label} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-medium text-slate-900 truncate">{row.label}</span>
                    <span className="text-slate-600 shrink-0">
                      {row.count} lead{row.count === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-stone-200/80 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#D4AF37]"
                      style={{
                        width: `${Math.max(8, Math.round((row.count / maxUtm) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Live SEO & Launch Readiness Quick Links */}
      <section className="rounded-2xl border border-stone-200 bg-white p-5 space-y-3">
        <h3 className="text-sm font-semibold text-slate-900">
          Live Site Health &amp; SEO Verification Links
        </h3>
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'Book Site Visit', href: '/visit' },
            { label: 'Sitemap XML', href: '/sitemap.xml' },
            { label: 'Robots TXT', href: '/robots.txt' },
            { label: 'OG Preview Card', href: '/opengraph-image' },
            { label: 'Web Manifest', href: '/manifest.webmanifest' },
            { label: 'About Page', href: '/about' },
            { label: 'Privacy Policy', href: '/privacy-policy' },
            { label: 'Terms Page', href: '/terms' },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FAF8F4] border border-stone-200 text-xs font-medium text-slate-700 hover:border-[#D4AF37]/60 hover:text-[#8C6812] transition"
            >
              {item.label}
              <ExternalLink className="w-3 h-3 text-slate-400" />
            </Link>
          ))}
        </div>
        <p className="text-[11px] text-slate-500">
          Remember to resubmit <code>/sitemap.xml</code> once inside Google Search Console and set
          your Google Business Profile website link using the <code>google_business</code> UTM preset above.
        </p>
      </section>
    </div>
  );
}