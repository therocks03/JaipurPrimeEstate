'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Check,
  Clock,
  Compass,
  IndianRupee,
  MessageCircle,
  Send,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { CORRIDORS } from '@/lib/corridors';
import { formatLeadSource } from '@/lib/utm';

const WA_ORIGIN = 'ht' + 'tps://wa.me';
const WHATSAPP_NUMBER = '917054133390';

const BUDGET_BANDS = [
  'Under Rs. 15 Lakh',
  'Rs. 15 - 25 Lakh',
  'Rs. 25 - 40 Lakh',
  'Rs. 40 - 75 Lakh',
  'Rs. 75 Lakh+',
  'Flexible / Exploring',
];

const TIME_SLOTS = [
  'Morning (9 AM - 12 PM)',
  'Afternoon (12 PM - 4 PM)',
  'Evening (4 PM - 7 PM)',
  'Flexible',
];

const QUICK_DAYS = ['Tomorrow', 'This Weekend', 'Next Week', 'Call to Decide'];

const inputCls =
  'w-full px-3.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-stone-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#D4AF37]/80';

export default function VisitBookingClient({
  defaultCorridor,
}: {
  defaultCorridor?: string;
}) {
  const supabase = useMemo(() => createClient(), []);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [corridor, setCorridor] = useState(defaultCorridor || 'Not Sure / Compare Options');
  const [budget, setBudget] = useState('Rs. 15 - 25 Lakh');
  const [plotSize, setPlotSize] = useState('100 - 150 sq. yd.');
  const [dayChoice, setDayChoice] = useState('This Weekend');
  const [exactDate, setExactDate] = useState('');
  const [minDate, setMinDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Populate date input minimum only after mount to satisfy cacheComponents prerendering
  useEffect(() => {
    const now = new Date();
    const localDate =
      now.getFullYear() +
      '-' +
      String(now.getMonth() + 1).padStart(2, '0') +
      '-' +
      String(now.getDate()).padStart(2, '0');
    queueMicrotask(() => setMinDate(localDate));
  }, []);

  const scheduleLabel = exactDate ? `${exactDate} (${timeSlot})` : `${dayChoice} (${timeSlot})`;

  const buildWaHref = () => {
    const lines = [
      'Hi Mr. Kedar Kholiya, I would like to book a Jaipur PrimeEstate site visit:',
      name.trim() ? `- Name: ${name.trim()}` : '',
      phone.trim() ? `- Phone: ${phone.trim()}` : '',
      `- Corridor: ${corridor}`,
      `- Budget: ${budget}`,
      plotSize.trim() ? `- Plot Size: ${plotSize.trim()}` : '',
      `- Preferred Slot: ${scheduleLabel}`,
      notes.trim() ? `- Notes: ${notes.trim()}` : '',
      'Please confirm available plots and the Google Maps meeting pin.',
    ].filter(Boolean);

    return `${WA_ORIGIN}/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;

    setSubmitting(true);
    setErrorMsg('');

    const messageSummary = [
      `Budget: ${budget}`,
      plotSize.trim() ? `Plot Size: ${plotSize.trim()}` : '',
      `Visit Slot: ${scheduleLabel}`,
      notes.trim() ? `Notes: ${notes.trim()}` : '',
    ]
      .filter(Boolean)
      .join(' | ');

    const { error } = await supabase.from('leads').insert([
      {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || null,
        interest: `Site Visit: ${corridor}`,
        message: messageSummary,
        source: formatLeadSource('visit_page'),
      },
    ]);

    setSubmitting(false);

    if (error) {
      setErrorMsg(
        'Could not save online right now—tap the WhatsApp button below to confirm your slot directly.'
      );
      return;
    }

    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-300 bg-white p-6 sm:p-8 space-y-5 shadow-sm">
        <div className="flex items-start gap-3">
          <span className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-700 flex items-center justify-center shrink-0">
            <Check className="w-5 h-5" />
          </span>
          <div className="space-y-1">
            <h2 className="text-xl font-semibold text-slate-900">
              Site Visit Request Received
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Thank you, <strong className="text-slate-900">{name}</strong>. Your preference for{' '}
              <strong className="text-slate-900">{corridor}</strong> ({scheduleLabel}) is saved for
              Mr. Kedar Kholiya.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <a
            href={buildWaHref()}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition"
          >
            <MessageCircle className="w-4 h-4" />
            Send Summary on WhatsApp for Faster Pin
          </a>
          <Link
            href="/calculator"
            className="inline-flex items-center justify-center px-4 py-3 rounded-xl bg-[#FAF8F4] border border-stone-300 text-xs font-semibold text-slate-800 hover:border-[#D4AF37]/70 transition"
          >
            Estimate Plot Cost
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="text-xs text-slate-500 hover:text-[#8C6812] underline"
        >
          Book another slot or update details
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 space-y-6 shadow-sm"
    >
      <div className="space-y-1">
        <h2 className="text-xl font-semibold text-slate-900">
          Choose Your Preferred Visit Slot
        </h2>
        <p className="text-xs text-slate-600">
          Submit your details once—no repeated calls. We will reply with shortlisted plot specs and
          exact Google Maps pin.
        </p>
      </div>

      {/* Contact */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Full Name *
          </label>
          <input
            required
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your Name"
            className={inputCls}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Phone / WhatsApp *
          </label>
          <input
            required
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 XXXXX XXXXX"
            className={inputCls}
          />
        </div>
      </div>

      {/* Corridor + Budget + Plot Size */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 mb-1.5">
            <Compass className="w-3.5 h-3.5 text-[#9A7418]" />
            Preferred Corridor
          </label>
          <select
            value={corridor}
            onChange={(e) => setCorridor(e.target.value)}
            className={inputCls}
          >
            <option value="Not Sure / Compare Options">Not Sure / Compare Options</option>
            {CORRIDORS.map((c) => (
              <option key={c.slug} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 mb-1.5">
            <IndianRupee className="w-3.5 h-3.5 text-[#9A7418]" />
            Approximate Budget
          </label>
          <select
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className={inputCls}
          >
            {BUDGET_BANDS.map((band) => (
              <option key={band} value={band}>
                {band}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Target Plot Size
          </label>
          <input
            type="text"
            value={plotSize}
            onChange={(e) => setPlotSize(e.target.value)}
            placeholder="e.g., 100 - 150 sq. yd. / corner"
            className={inputCls}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Email (Optional)
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className={inputCls}
          />
        </div>
      </div>

      {/* Preferred Day */}
      <div className="space-y-2.5">
        <label className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700">
          <Calendar className="w-3.5 h-3.5 text-[#9A7418]" />
          Preferred Day
        </label>
        <div className="flex flex-wrap gap-2">
          {QUICK_DAYS.map((d) => {
            const active = !exactDate && dayChoice === d;
            return (
              <button
                key={d}
                type="button"
                onClick={() => {
                  setExactDate('');
                  setDayChoice(d);
                }}
                className={`text-xs px-3 py-1.5 rounded-full border font-medium transition ${
                  active
                    ? 'bg-[#D4AF37] border-[#D4AF37] text-[#07090D]'
                    : 'bg-[#FAF8F4] border-stone-200 text-slate-700 hover:border-[#D4AF37]/60'
                }`}
              >
                {d}
              </button>
            );
          })}
        </div>
        <div className="max-w-xs pt-1">
          <input
            type="date"
            min={minDate || undefined}
            value={exactDate}
            onChange={(e) => setExactDate(e.target.value)}
            aria-label="Or pick an exact visit date"
            className={inputCls}
          />
          <p className="text-[11px] text-slate-500 mt-1">Or pick an exact calendar date.</p>
        </div>
      </div>

      {/* Time Slot */}
      <div className="space-y-2.5">
        <label className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700">
          <Clock className="w-3.5 h-3.5 text-[#9A7418]" />
          Time Slot
        </label>
        <div className="flex flex-wrap gap-2">
          {TIME_SLOTS.map((slot) => (
            <button
              key={slot}
              type="button"
              onClick={() => setTimeSlot(slot)}
              className={`text-xs px-3 py-1.5 rounded-full border font-medium transition ${
                timeSlot === slot
                  ? 'bg-[#D4AF37] border-[#D4AF37] text-[#07090D]'
                  : 'bg-[#FAF8F4] border-stone-200 text-slate-700 hover:border-[#D4AF37]/60'
              }`}
            >
              {slot}
            </button>
          ))}
        </div>
      </div>

      {/* Notes */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          Specific Plots or Questions (Optional)
        </label>
        <textarea
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="e.g., Want east-facing or corner plots with bank-loan eligibility"
          className={inputCls}
        />
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-300 bg-rose-50 p-3.5 text-xs text-rose-800 space-y-2">
          <p>{errorMsg}</p>
          <a
            href={buildWaHref()}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 font-semibold text-emerald-800 underline"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            Confirm on WhatsApp instead
          </a>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-[#E5C76B] to-[#C49B2A] text-[#07090D] text-sm font-semibold hover:brightness-105 transition disabled:opacity-60"
        >
          <Send className="w-4 h-4" />
          {submitting ? 'Booking Request...' : 'Request Site Visit'}
        </button>

        <a
          href={buildWaHref()}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 transition"
        >
          <MessageCircle className="w-4 h-4" />
          Book Directly on WhatsApp
        </a>
      </div>

      <p className="text-[11px] text-slate-500">
        Your details are used only to coordinate this visit and share matching options. See our{' '}
        <Link href="/privacy-policy" className="text-[#8C6812] hover:underline">
          Privacy Policy
        </Link>
        .
      </p>
    </form>
  );
}