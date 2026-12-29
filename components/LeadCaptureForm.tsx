'use client';

import { formatLeadSource } from '@/lib/utm';
import { useMemo, useState } from 'react';
import { Check, MessageCircle, Send } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function LeadCaptureForm({
  defaultInterest = '',
  source = 'website',
  title = 'Schedule a Direct Site Visit',
}: {
  defaultInterest?: string;
  source?: string;
  title?: string;
}) {
  const supabase = useMemo(() => createClient(), []);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [interest, setInterest] = useState(defaultInterest);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    const { error } = await supabase.from('leads').insert([
      {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || null,
        interest: interest.trim() || null,
        message: message.trim() || null,
        source: formatLeadSource(source),
      },
    ]);

    setSubmitting(false);

    if (error) {
      setErrorMsg('Could not submit right now. Please reach out on WhatsApp below.');
      return;
    }

    setSubmitted(true);
  };

  const waHref = `https://wa.me/917054133390?text=${encodeURIComponent(
    `Hi Jaipur PrimeEstate, I am ${name || 'interested'}${interest ? ` regarding "${interest}"` : ''}. Please share details and site visit timings.`
  )}`;

  if (submitted) {
    return (
      <div className="rounded-2xl border border-emerald-300 bg-emerald-500/10 p-6 text-center space-y-3">
        <div className="w-10 h-10 rounded-full bg-emerald-400/20 text-emerald-700 flex items-center justify-center mx-auto">
          <Check className="w-5 h-5"/>
        </div>
        <h3 className="text-lg font-semibold text-slate-900">Request Received</h3>
        <p className="text-xs text-slate-700 leading-relaxed">
          Thank you, {name}. Mr. Kedar Kholiya&apos;s team has saved your enquiry and will connect shortly.
        </p>
        <a
          href={waHref}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#D4AF37] text-[#07090D] text-xs font-semibold hover:bg-[#E5C76B] transition"
        >
          <MessageCircle className="w-4 h-4"/>
          Ping on WhatsApp Now
        </a>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-stone-200 bg-[#F4F0E8] backdrop-blur-xl p-6 space-y-4"
    >
      <div>
        <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
        <p className="text-xs text-slate-600 mt-1">Direct callback &amp; transparent documentation walkthrough.</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <input
          required
          placeholder="Full Name *"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-sm text-slate-900 placeholder:text-slate-600 focus:outline-none focus:border-[#D4AF37]/60"
        />
        <input
          required
          type="tel"
          placeholder="Phone / WhatsApp *"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-sm text-slate-900 placeholder:text-slate-600 focus:outline-none focus:border-[#D4AF37]/60"
        />
      </div>

      <input
        type="email"
        placeholder="Email (optional)"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-sm text-slate-900 placeholder:text-slate-600 focus:outline-none focus:border-[#D4AF37]/60"
      />

      <input
        placeholder="Preferred Corridor or Project"
        value={interest}
        onChange={(e) => setInterest(e.target.value)}
        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-sm text-slate-900 placeholder:text-slate-600 focus:outline-none focus:border-[#D4AF37]/60"
      />

      <textarea
        rows={3}
        placeholder="Budget range, plot size, or preferred visit day"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-stone-200 text-sm text-slate-900 placeholder:text-slate-600 focus:outline-none focus:border-[#D4AF37]/60"
      />

      {errorMsg && <p className="text-xs text-rose-700">{errorMsg}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-full items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-[#E5C76B] to-[#C49B2A] text-[#07090D] text-sm font-semibold hover:brightness-110 transition disabled:opacity-60"
      >
        <Send className="w-4 h-4"/>
        {submitting ? 'Saving Enquiry...' : 'Request Site Visit'}
      </button>

      <a
        href={waHref}
        target="_blank"
        rel="noreferrer"
        className="inline-flex w-full items-center justify-center gap-2 py-2.5 rounded-xl border border-stone-300 text-xs font-medium text-slate-800 hover:border-[#D4AF37]/50 hover:text-[#8C6812] transition"
      >
        <MessageCircle className="w-3.5 h-3.5"/>
        Or Chat Instantly on WhatsApp
      </a>
    </form>
  );
}