'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  CalendarClock,
  Check,
  Copy,
  MessageCircle,
  Phone,
  Printer,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { normalizeIndianPhone } from '@/lib/property-utils';

const ADMIN_EMAIL = 'admin@jaipurprimeestate.com';
const SITE_URL = 'ht' + 'tps://www.jaipurprimeestate.com';
const WA_ORIGIN = 'ht' + 'tps://wa.me';

interface ScriptLead {
  id: number;
  name: string | null;
  phone: string | null;
  interest: string | null;
  message: string | null;
  source: string | null;
  status: string | null;
  follow_up_date: string | null;
  admin_notes: string | null;
  created_at: string;
}

interface ScriptProperty {
  id: number;
  slug: string;
  name: string;
  location: string | null;
  price: string | null;
  plot_size: string | null;
  tag: string | null;
  status: string | null;
}

type SheetFilter = 'due' | 'open' | 'new' | 'upcoming';

const TEMPLATES = [
  {
    id: 'first_reply',
    label: '1. Instant First Reply (New Lead)',
    build: (buyer: string, plot: ScriptProperty | null, interest: string) =>
      [
        `Namaste ${buyer},`,
        `Jaipur PrimeEstate se Mr. Kedar Kholiya baat kar raha hoon. Aapki enquiry mili${plot ? ` — *${plot.name}*` : interest ? ` (${interest})` : ''}.`,
        plot
          ? `Key details: ${[plot.location, plot.price, plot.plot_size, plot.tag].filter(Boolean).join(' · ')}.`
          : 'Main aapke budget aur preferred corridor ke hisaab se 2–3 verified options shortlist kar sakta hoon.',
        'Kya hum 2 minute call par baat kar sakte hain, ya aap direct WhatsApp par details lena chahenge?',
        plot ? `Blueprint: ${SITE_URL}/property/${plot.slug}` : `Active plots: ${SITE_URL}/property`,
      ].join('\n\n'),
  },
  {
    id: 'brochure_share',
    label: '2. Brochure & Blueprint Share',
    build: (buyer: string, plot: ScriptProperty | null) =>
      [
        `Namaste ${buyer},`,
        plot
          ? `Yahan *${plot.name}* (${plot.location || 'Jaipur'}) ki printable brochure aur full layout summary hai:`
          : 'Yahan Jaipur PrimeEstate ke active JDA/RERA plots ki list hai:',
        plot
          ? `Printable Brochure (PDF): ${SITE_URL}/property/${plot.slug}/brochure\nFull Details: ${SITE_URL}/property/${plot.slug}`
          : `Active Plots: ${SITE_URL}/property`,
        `Agar aap dusre options se side-by-side compare karna chahein: ${SITE_URL}/compare`,
        'Dekhne ke baad batayiye — main site visit ya exact plot availability share kar dunga.',
      ].join('\n\n'),
  },
  {
    id: 'day2_nudge',
    label: '3. Day-2 Gentle Check-In',
    build: (buyer: string, plot: ScriptProperty | null) =>
      [
        `Namaste ${buyer},`,
        `Kal humne ${plot ? `*${plot.name}*` : 'Jaipur residential plots'} ke baare mein message kiya tha. Koi jaldbazi nahi hai — bas confirm karna tha ki aapko location, size ya budget ke regarding koi sawal toh nahi hai?`,
        'Agar aap apna approximate budget aur preferred area bata dein, toh sirf matching verified options hi share karunga.',
      ].join('\n\n'),
  },
  {
    id: 'visit_confirm',
    label: '4. Site Visit Confirmation',
    build: (buyer: string, plot: ScriptProperty | null) =>
      [
        `Namaste ${buyer},`,
        `Aapka daytime site visit confirm karne ke liye reminder${plot ? ` — *${plot.name}* (${plot.location || 'Jaipur'})` : ''}.`,
        'Visit ke dauran hum actual road width, surrounding development, plot demarcation aur available JDA/RERA papers walk-through karenge.',
        `Visit details update karne ke liye: ${SITE_URL}/visit`,
        'Nikalne se 30 minute pehle message ya call kar dijiyega — main exact Google Maps pin share kar dunga. (+91 7054133390)',
      ].join('\n\n'),
  },
  {
    id: 'post_visit_cost',
    label: '5. Post-Visit Feedback & Cost Sheet',
    build: (buyer: string, plot: ScriptProperty | null) =>
      [
        `Namaste ${buyer},`,
        `Aaj visit ke liye samay nikalne ka dhanyawad!${plot ? ` *${plot.name}* ke baare mein aapka feedback kaisa raha?` : ''}`,
        `Total all-in outlay (PLC, editable stamp duty/registry buffer, aur loan EMI) estimate karne ke liye aap yeh Cost Calculator dekh sakte hain:\n${SITE_URL}/calculator`,
        'Agar aap kisi specific plot number ya corner option par hold/verification papers dekhna chahte hain toh batayiye.',
      ].join('\n\n'),
  },
  {
    id: 'verification_checklist',
    label: '6. JDA / RERA Verification Reassurance',
    build: (buyer: string, plot: ScriptProperty | null) =>
      [
        `Namaste ${buyer},`,
        `Booking se pehle transparent verification zaroori hai. Aap humse ${plot ? `*${plot.name}*` : 'shortlisted plots'} ke liye yeh documents inspect kar sakte hain:`,
        '- Approved layout map & plot road width\n- JDA patta / 90A–90B conversion papers\n- Title chain & RERA registration ID (jahan applicable ho)\n- Written break-up (rate, PLC, development & registry)',
        `Detailed verification guide: ${SITE_URL}/about`,
      ].join('\n\n'),
  },
  {
    id: 'reengage',
    label: '7. Re-Engagement / Fresh Inventory',
    build: (buyer: string, plot: ScriptProperty | null) =>
      [
        `Namaste ${buyer},`,
        plot
          ? `Aapki requirement ke hisaab se ek fresh option active hai: *${plot.name}* (${plot.location || 'Jaipur'}) — ${plot.price || 'Price on Request'}.`
          : 'Is hafte Jaipur growth corridors (Tonk Road, Ajmer Road, Ring Road, Jagatpura) mein kuch naye verified plots list hue hain.',
        plot ? `Details: ${SITE_URL}/property/${plot.slug}` : `Explore: ${SITE_URL}/property`,
        'Agar abhi bhi plot dekh rahe hain toh batayiye — main updated price sheet bhej dunga.',
      ].join('\n\n'),
  },
];

export default function AdminScriptsClient() {
  const supabase = useMemo(() => createClient(), []);
  const [authorized, setAuthorized] = useState<'loading' | 'yes' | 'no'>('loading');
  const [leads, setLeads] = useState<ScriptLead[]>([]);
  const [properties, setProperties] = useState<ScriptProperty[]>([]);
  const [todayStr, setTodayStr] = useState('');

  const [tab, setTab] = useState<'sheet' | 'playbook'>('sheet');
  const [sheetFilter, setSheetFilter] = useState<SheetFilter>('open');

  const [selectedLeadId, setSelectedLeadId] = useState<string>('');
  const [selectedSlug, setSelectedSlug] = useState<string>('');
  const [templateId, setTemplateId] = useState<string>(TEMPLATES[0].id);
  const [editedText, setEditedText] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const now = new Date();
    const localDate =
      now.getFullYear() +
      '-' +
      String(now.getMonth() + 1).padStart(2, '0') +
      '-' +
      String(now.getDate()).padStart(2, '0');
    queueMicrotask(() => setTodayStr(localDate));

    let active = true;
    async function boot() {
      const { data: userRes } = await supabase.auth.getUser();
      if (!active) return;

      if (!userRes.user || userRes.user.email !== ADMIN_EMAIL) {
        setAuthorized('no');
        return;
      }
      setAuthorized('yes');

      const [{ data: leadRows }, { data: propRows }] = await Promise.all([
        supabase
          .from('leads')
          .select(
            'id, name, phone, interest, message, source, status, follow_up_date, admin_notes, created_at'
          )
          .order('created_at', { ascending: false })
          .limit(300),
        supabase
          .from('properties')
          .select('id, slug, name, location, price, plot_size, tag, status')
          .neq('status', 'Sold')
          .order('created_at', { ascending: false }),
      ]);

      if (!active) return;
      setLeads((leadRows || []) as ScriptLead[]);
      setProperties((propRows || []) as ScriptProperty[]);
    }

    void boot();
    return () => {
      active = false;
    };
  }, [supabase]);

  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      const st = l.status || 'New';
      const closed = st === 'Closed' || st === 'Not Interested';
      if (sheetFilter === 'open') return !closed;
      if (sheetFilter === 'new') return st === 'New';
      if (sheetFilter === 'due') {
        return Boolean(l.follow_up_date && todayStr !== '' && l.follow_up_date <= todayStr && !closed);
      }
      if (sheetFilter === 'upcoming') {
        return Boolean(l.follow_up_date && todayStr !== '' && l.follow_up_date > todayStr && !closed);
      }
      return true;
    });
  }, [leads, sheetFilter, todayStr]);

  const selectedLead = leads.find((l) => String(l.id) === selectedLeadId) || null;
  const selectedProperty = properties.find((p) => p.slug === selectedSlug) || null;
  const activeTemplate = TEMPLATES.find((t) => t.id === templateId) || TEMPLATES[0];

  const generatedText = useMemo(() => {
    const buyerGreeting = selectedLead?.name?.trim() ? `${selectedLead.name.trim()} Ji` : 'Ji';
    return activeTemplate.build(buyerGreeting, selectedProperty, selectedLead?.interest || '');
  }, [activeTemplate, selectedLead, selectedProperty]);

  const draftText = editedText ?? generatedText;
  const waRecipient = normalizeIndianPhone(selectedLead?.phone || null);
  const waSendUrl = waRecipient
    ? `${WA_ORIGIN}/${waRecipient}?text=${encodeURIComponent(draftText)}`
    : `${WA_ORIGIN}/?text=${encodeURIComponent(draftText)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(draftText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const openPlaybookForLead = (lead: ScriptLead) => {
    setSelectedLeadId(String(lead.id));
    setTemplateId((lead.status || 'New') === 'New' ? 'first_reply' : 'day2_nudge');
    setEditedText(null);
    setTab('playbook');
  };

  if (authorized === 'loading') {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-20 text-sm text-slate-600">
        Loading Follow-Up &amp; Closing Studio...
      </div>
    );
  }

  if (authorized === 'no') {
    return (
      <div className="max-w-lg mx-auto px-4 py-20">
        <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center space-y-4 shadow-sm">
          <ShieldAlert className="w-8 h-8 text-[#9A7418] mx-auto" />
          <h1 className="text-xl font-semibold text-slate-900">Admin Sign-In Required</h1>
          <p className="text-sm text-slate-600">
            Sign in inside the Jaipur PrimeEstate Command Center first to open your daily call
            sheet and personalized WhatsApp scripts.
          </p>
          <Link
            href="/admin"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#D4AF37] text-[#07090D] text-xs font-semibold hover:bg-[#E5C76B] transition"
          >
            Go to /admin Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <style>{'@page { size: A4 portrait; margin: 10mm; } @media print { body { background: #ffffff !important; } }'}</style>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6 print:py-2 print:max-w-none">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 print:border-b print:border-stone-300 print:pb-3">
          <div className="space-y-1">
            <Link
              href="/admin"
              className="print:hidden inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#8C6812] transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Command Center
            </Link>
            <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
              Daily Call Sheet &amp; WhatsApp Closing Studio
            </h1>
            <p className="text-xs text-slate-600">
              Date: {todayStr || 'Today'} · Direct desk: Mr. Kedar Kholiya (+91 7054133390)
            </p>
          </div>

          <div className="print:hidden flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('sheet')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition ${
                tab === 'sheet'
                  ? 'bg-[#D4AF37] text-[#07090D]'
                  : 'bg-white border border-stone-200 text-slate-700 hover:text-slate-900'
              }`}
            >
              <CalendarClock className="w-3.5 h-3.5" />
              Daily Call Sheet ({filteredLeads.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('playbook')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition ${
                tab === 'playbook'
                  ? 'bg-[#D4AF37] text-[#07090D]'
                  : 'bg-white border border-stone-200 text-slate-700 hover:text-slate-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              WhatsApp Playbook (7)
            </button>
          </div>
        </header>

        {/* TAB 1: Printable Daily Call Sheet */}
        {tab === 'sheet' && (
          <div className="space-y-4">
            <div className="print:hidden rounded-2xl border border-stone-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { key: 'due', label: 'Due Today / Overdue' },
                    { key: 'open', label: 'All Open Leads' },
                    { key: 'new', label: 'New Only' },
                    { key: 'upcoming', label: 'Upcoming Follow-Ups' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setSheetFilter(item.key)}
                    className={`text-xs px-3 py-1.5 rounded-full border font-medium transition ${
                      sheetFilter === item.key
                        ? 'bg-[#D4AF37] border-[#D4AF37] text-[#07090D]'
                        : 'bg-[#FAF8F4] border-stone-200 text-slate-700 hover:border-[#D4AF37]/60'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#E5C76B] to-[#C49B2A] text-[#07090D] text-xs font-semibold hover:brightness-105 transition"
              >
                <Printer className="w-3.5 h-3.5" />
                Print A4 Call Sheet
              </button>
            </div>

            {filteredLeads.length === 0 ? (
              <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-slate-600">
                No leads match this filter right now. Switch to <strong>All Open Leads</strong> to
                view every active buyer inquiry.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredLeads.map((lead) => {
                  const cleanPhone = normalizeIndianPhone(lead.phone);
                  const isDue = Boolean(
                    lead.follow_up_date &&
                      todayStr !== '' &&
                      lead.follow_up_date <= todayStr &&
                      lead.status !== 'Closed' &&
                      lead.status !== 'Not Interested'
                  );

                  return (
                    <article
                      key={lead.id}
                      className="rounded-2xl border border-stone-200 bg-white p-4 sm:p-5 flex flex-wrap items-start justify-between gap-4 break-inside-avoid"
                    >
                      <div className="space-y-1.5 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-base font-semibold text-slate-900">
                            {lead.name || 'Unnamed Buyer'}
                          </h2>
                          <span className="px-2 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-[10px] font-semibold text-sky-700">
                            {lead.status || 'New'}
                          </span>
                          {isDue && (
                            <span className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-300 text-[10px] font-semibold text-amber-800">
                              Follow-up due
                            </span>
                          )}
                          {lead.source && (
                            <span className="px-2 py-0.5 rounded-full bg-stone-100 border border-stone-200 text-[10px] text-slate-600">
                              {lead.source}
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-slate-700">
                          <strong>{lead.phone || 'No phone'}</strong>
                          {lead.interest ? ` · ${lead.interest}` : ''}
                          {lead.follow_up_date ? ` · Next Call: ${lead.follow_up_date}` : ''}
                        </p>

                        {lead.message && (
                          <p className="text-xs text-slate-600">{lead.message}</p>
                        )}
                        {lead.admin_notes && (
                          <p className="text-xs rounded-lg bg-[#FAF8F4] border border-stone-200 px-3 py-2 text-slate-800">
                            <strong>Saved Note:</strong> {lead.admin_notes}
                          </p>
                        )}
                      </div>

                      <div className="print:hidden flex flex-wrap items-center gap-2 shrink-0">
                        {lead.phone && (
                          <a
                            href={`tel:${lead.phone.replace(/\s+/g, '')}`}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#FAF8F4] border border-stone-300 text-xs font-semibold text-slate-900 hover:border-[#D4AF37]/70 transition"
                          >
                            <Phone className="w-3.5 h-3.5 text-[#9A7418]" />
                            Call
                          </a>
                        )}
                        {cleanPhone && (
                          <button
                            type="button"
                            onClick={() => openPlaybookForLead(lead)}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-300 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            Draft WhatsApp
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Hinglish WhatsApp Closing Playbook */}
        {tab === 'playbook' && (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <aside className="lg:col-span-5 rounded-2xl border border-stone-200 bg-white p-5 space-y-4 shadow-sm">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Personalize Message</h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  Pick a buyer and/or live plot to auto-fill names, specs, brochure PDF, and links.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  1. Buyer / Lead (Optional)
                </label>
                <select
                  value={selectedLeadId}
                  onChange={(e) => {
                    setSelectedLeadId(e.target.value);
                    setEditedText(null);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-stone-300 text-sm text-slate-900 focus:outline-none focus:border-[#D4AF37]/80"
                >
                  <option value="">General Buyer (No specific lead)</option>
                  {leads.map((l) => (
                    <option key={l.id} value={String(l.id)}>
                      {l.name || 'Unnamed'} — {l.phone || 'No phone'} ({l.status || 'New'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  2. Featured Active Plot (Optional)
                </label>
                <select
                  value={selectedSlug}
                  onChange={(e) => {
                    setSelectedSlug(e.target.value);
                    setEditedText(null);
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-stone-300 text-sm text-slate-900 focus:outline-none focus:border-[#D4AF37]/80"
                >
                  <option value="">General Inventory Links</option>
                  {properties.map((p) => (
                    <option key={p.slug} value={p.slug}>
                      {p.name} — {p.price || 'On Request'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5 pt-2 border-t border-stone-200">
                <p className="text-xs font-semibold text-slate-700">3. Follow-Up Stage</p>
                <div className="space-y-1.5">
                  {TEMPLATES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setTemplateId(t.id);
                        setEditedText(null);
                      }}
                      className={`w-full text-left px-3.5 py-2 rounded-xl text-xs font-medium border transition ${
                        templateId === t.id
                          ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#7A590D] font-semibold'
                          : 'bg-[#FAF8F4] border-stone-200 text-slate-700 hover:border-[#D4AF37]/60'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            </aside>

            <section className="lg:col-span-7 rounded-2xl border border-[#D4AF37]/50 bg-white p-5 sm:p-6 space-y-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">{activeTemplate.label}</h2>
                  <p className="text-xs text-slate-600">
                    {selectedLead?.phone
                      ? `Target: ${selectedLead.name || 'Buyer'} (${selectedLead.phone})`
                      : 'No phone selected — WhatsApp will let you pick the contact.'}
                  </p>
                </div>

                {editedText !== null && (
                  <button
                    type="button"
                    onClick={() => setEditedText(null)}
                    className="text-xs font-semibold text-[#8C6812] hover:underline"
                  >
                    Reset to Template
                  </button>
                )}
              </div>

              <textarea
                rows={12}
                value={draftText}
                onChange={(e) => setEditedText(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[#FAF8F4] border border-stone-300 text-sm text-slate-900 leading-relaxed focus:outline-none focus:border-[#D4AF37]/80"
              />

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FAF8F4] border border-stone-300 text-xs font-semibold text-slate-800 hover:border-[#D4AF37]/70 transition"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-700" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copied ? 'Copied!' : 'Copy Message'}
                </button>

                <a
                  href={waSendUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition"
                >
                  <MessageCircle className="w-4 h-4" />
                  {waRecipient ? 'Send to Buyer on WhatsApp' : 'Open in WhatsApp'}
                </a>
              </div>
            </section>
          </div>
        )}
      </div>
    </>
  );
}