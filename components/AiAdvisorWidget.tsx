'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Bot,
  Calendar,
  Check,
  Clock,
  Compass,
  IndianRupee,
  MessageCircle,
  Send,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { formatLeadSource } from '@/lib/utm';

export interface AdvisorPropertyRef {
  id: number;
  slug: string;
  name: string;
  location: string | null;
  price: string | null;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  suggestedIds?: number[];
}

interface Qualification {
  budget: string | null;
  corridor: string | null;
  timeline: string | null;
  visit_slot: string | null;
}

const WHATSAPP_NUMBER = '917054133390';

const QUICK_QUESTIONS = [
  'Tonk Road pe 25 lakh tak JDA plot hai kya?',
  'What is 90B approval?',
  'How do I verify a RERA number?',
  'Is Sunday site visit chahiye',
];

const EMPTY_QUAL: Qualification = {
  budget: null,
  corridor: null,
  timeline: null,
  visit_slot: null,
};

export default function AiAdvisorWidget({
  properties,
}: {
  properties: AdvisorPropertyRef[];
}) {
  const supabase = useMemo(() => createClient(), []);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: 'Namaste! I am the Jaipur PrimeEstate AI Advisor. Share your budget, preferred corridor, and timeline in English or Hinglish—I will shortlist active JDA/RERA plots and prepare a 1-tap WhatsApp summary for Mr. Kedar Kholiya.',
    },
  ]);

  const [qual, setQual] = useState<Qualification>(EMPTY_QUAL);
  const [showHandoffForm, setShowHandoffForm] = useState(false);
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [savingLead, setSavingLead] = useState(false);
  const [leadSaved, setLeadSaved] = useState(false);
  const [leadError, setLeadError] = useState('');

  const propertyMap = useMemo(() => {
    return new Map(properties.map((p) => [p.id, p]));
  }, [properties]);

  const matchedPlotNames = useMemo(() => {
    const uniqueIds = new Set<number>();
    for (const msg of messages) {
      if (Array.isArray(msg.suggestedIds)) {
        for (const id of msg.suggestedIds) {
          uniqueIds.add(id);
        }
      }
    }
    return Array.from(uniqueIds)
      .map((id) => propertyMap.get(id)?.name)
      .filter((name): name is string => Boolean(name))
      .slice(0, 3);
  }, [messages, propertyMap]);

  const hasAnyQual = Boolean(
    qual.budget || qual.corridor || qual.timeline || qual.visit_slot
  );
  const hasUserTurn = messages.some((m) => m.role === 'user');

  const buildWaHref = (nameOverride?: string, phoneOverride?: string) => {
    const finalName = (nameOverride ?? buyerName).trim();
    const finalPhone = (phoneOverride ?? buyerPhone).trim();
    const lastUserQuery = [...messages]
      .reverse()
      .find((m) => m.role === 'user')?.text || '';

    const lines = [
      'Hi Mr. Kedar Kholiya, I used the Jaipur PrimeEstate AI Advisor:',
      finalName ? `- Name: ${finalName}` : '',
      finalPhone ? `- Phone: ${finalPhone}` : '',
      qual.budget ? `- Budget: ${qual.budget}` : '',
      qual.corridor ? `- Corridor: ${qual.corridor}` : '',
      qual.timeline ? `- Timeline: ${qual.timeline}` : '',
      qual.visit_slot ? `- Preferred Visit: ${qual.visit_slot}` : '',
      matchedPlotNames.length > 0 ? `- Shortlisted Plots: ${matchedPlotNames.join(', ')}` : '',
      lastUserQuery ? `- Query: ${lastUserQuery.slice(0, 140)}` : '',
      'Please share verified layout details and available site visit slots.',
    ].filter(Boolean);

    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = { role: 'user', text: trimmed };
    const nextHistory = [...messages, userMsg].slice(-6).map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    setLeadError('');

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'advisor_chat',
          message: trimmed,
          history: nextHistory,
          qualification: qual,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: 'I could not reach the advisor right now. You can save your requirement below or tap WhatsApp (+91 7054133390) directly.',
          },
        ]);
        setShowHandoffForm(true);
        return;
      }

      if (data.qualification && typeof data.qualification === 'object') {
        const q = data.qualification as Partial<Qualification>;
        setQual((prev) => ({
          budget: q.budget || prev.budget,
          corridor: q.corridor || prev.corridor,
          timeline: q.timeline || prev.timeline,
          visit_slot: q.visit_slot || prev.visit_slot,
        }));
      }

      if (data.readyForHandoff) {
        setShowHandoffForm(true);
      }

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: String(data.reply || 'Happy to assist—reach out on +91 7054133390.'),
          suggestedIds: Array.isArray(data.suggestedIds) ? data.suggestedIds : [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'Network error. Please retry or use the 1-tap WhatsApp handoff below.',
        },
      ]);
      setShowHandoffForm(true);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveLead = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim() || !buyerPhone.trim()) return;

    setSavingLead(true);
    setLeadError('');

    const lastUserQuery = [...messages]
      .reverse()
      .find((m) => m.role === 'user')?.text || '';

    const interest =
      matchedPlotNames.length > 0
        ? matchedPlotNames.join(', ')
        : qual.corridor || 'Jaipur Plot Enquiry';

    const messageSummary = [
      qual.budget ? `Budget: ${qual.budget}` : '',
      qual.corridor ? `Corridor: ${qual.corridor}` : '',
      qual.timeline ? `Timeline: ${qual.timeline}` : '',
      qual.visit_slot ? `Visit: ${qual.visit_slot}` : '',
      lastUserQuery ? `Chat: ${lastUserQuery.slice(0, 180)}` : '',
    ]
      .filter(Boolean)
      .join(' | ');

    const { error } = await supabase.from('leads').insert([
      {
        name: buyerName.trim(),
        phone: buyerPhone.trim(),
        email: null,
        interest,
        message: messageSummary || 'AI Advisor Enquiry',
        source: formatLeadSource('ai_advisor'),
      },
    ]);

    setSavingLead(false);

    if (error) {
      setLeadError('Could not save online right now—tap the WhatsApp button below to send your summary directly.');
      return;
    }

    setLeadSaved(true);
  };

  return (
    <section id="advisor" className="max-w-7xl mx-auto px-4 sm:px-6 py-20 border-t border-stone-200">
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-5">
          <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-sky-700 font-semibold">
            <Bot className="w-3.5 h-3.5"/>
            24/7 Hinglish Qualifier · Zero Setup
          </p>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
            Ask Anything &amp; Send Your Summary in One Tap
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Get instant clarity on active Jaipur listings, JDA &amp; RERA verification steps, 90B
            conversion, and loan checklists in English or Hinglish. Your requirement saves straight
            into our desk with a pre-filled WhatsApp handoff to Mr. Kedar Kholiya.
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            {QUICK_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="text-xs px-3 py-2 rounded-xl bg-[#F1EDE4] border border-stone-200 text-slate-700 hover:border-[#D4AF37]/60 hover:text-[#8C6812] transition text-left"
              >
                {q}
              </button>
            ))}
          </div>

          <a
            href={buildWaHref()}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700 hover:text-emerald-800 pt-2"
          >
            <MessageCircle className="w-4 h-4"/>
            Skip chat? Send summary directly to +91 7054133390
          </a>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-stone-200 bg-white overflow-hidden shadow-2xl shadow-stone-200/80">
          {/* Card Header */}
          <div className="px-5 py-3.5 border-b border-stone-200 flex flex-wrap items-center justify-between gap-2 bg-[#F7F4EE]">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-900">
              <Sparkles className="w-3.5 h-3.5 text-[#9A7418]"/>
              PrimeEstate AI Advisor
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowHandoffForm((v) => !v)}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-lg border border-[#D4AF37]/40 bg-[#D4AF37]/10 text-[#8C6812] hover:bg-[#D4AF37]/20 transition"
              >
                <UserCheck className="w-3 h-3"/>
                {showHandoffForm ? 'Hide Save Form' : 'Save & WhatsApp'}
              </button>
              <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-emerald-700">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live
              </span>
            </div>
          </div>

          {/* Live Qualification Chips */}
          {(hasAnyQual || hasUserTurn) && (
            <div className="px-4 py-2.5 border-b border-stone-200 bg-[#F5F2EB] flex flex-wrap gap-2 text-[11px]">
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border ${
                  qual.budget
                    ? 'border-[#D4AF37]/40 bg-[#D4AF37]/10 text-[#8C6812]'
                    : 'border-stone-200 text-slate-500'
                }`}
              >
                <IndianRupee className="w-3 h-3"/>
                {qual.budget || 'Budget: —'}
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border ${
                  qual.corridor
                    ? 'border-[#D4AF37]/40 bg-[#D4AF37]/10 text-[#8C6812]'
                    : 'border-stone-200 text-slate-500'
                }`}
              >
                <Compass className="w-3 h-3"/>
                {qual.corridor || 'Corridor: —'}
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border ${
                  qual.timeline
                    ? 'border-[#D4AF37]/40 bg-[#D4AF37]/10 text-[#8C6812]'
                    : 'border-stone-200 text-slate-500'
                }`}
              >
                <Clock className="w-3 h-3"/>
                {qual.timeline || 'Timeline: —'}
              </span>
              {qual.visit_slot && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-emerald-300 bg-emerald-500/10 text-emerald-700">
                  <Calendar className="w-3 h-3"/>
                  {qual.visit_slot}
                </span>
              )}
            </div>
          )}

          {/* Chat Messages */}
          <div className="p-5 space-y-4 max-h-[340px] overflow-y-auto">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#D4AF37] text-[#07090D] font-medium'
                      : 'bg-stone-100 border border-stone-200 text-slate-800'
                  }`}
                >
                  {m.text}
                </div>

                {m.role === 'assistant' && m.suggestedIds && m.suggestedIds.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-2 max-w-[92%]">
                    {m.suggestedIds.map((id) => {
                      const prop = propertyMap.get(id);
                      if (!prop) return null;
                      return (
                        <Link className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-[#D4AF37]/10 border border-[#D4AF37]/40 text-[#8C6812] hover:bg-[#D4AF37]/20 transition" href="{`/property/${prop.slug}`}" key="{id}">
                          <span>{prop.name}</span>
                          <ArrowRight className="w-3 h-3"/>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="text-xs text-slate-600 px-1">
                Checking active Jaipur listings...
              </div>
            )}
          </div>

          {/* Steady Inline Lead Save & 1-Tap WhatsApp Handoff Panel */}
          {showHandoffForm && (
            <div className="px-4 py-4 border-t border-[#D4AF37]/25 bg-[#D4AF37]/[0.05]">
              {leadSaved ? (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <span className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-4 h-4"/>
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-slate-900">
                        Requirement Saved for Mr. Kedar Kholiya
                      </p>
                      <p className="text-[11px] text-slate-700 mt-0.5">
                        Tap WhatsApp to send your pre-filled summary straight to +91 7054133390.
                      </p>
                    </div>
                  </div>
                  <a
                    href={buildWaHref()}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 text-[#07090D] text-xs font-semibold hover:bg-emerald-400 transition shrink-0"
                  >
                    <MessageCircle className="w-4 h-4"/>
                    Send on WhatsApp
                  </a>
                </div>
              ) : (
                <form onSubmit={handleSaveLead} className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#8C6812]">
                      Save Requirement &amp; Get 1-Tap WhatsApp Summary
                    </span>
                    <a
                      href={buildWaHref()}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11px] text-emerald-700 hover:underline inline-flex items-center gap-1"
                    >
                      <MessageCircle className="w-3 h-3"/>
                      Open WhatsApp directly
                    </a>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-2.5">
                    <input
                      required
                      type="text"
                      placeholder="Your Name *"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-[#FAF8F4] border border-stone-300 text-xs text-slate-900 placeholder:text-slate-600 focus:outline-none focus:border-[#D4AF37]/70"
                    />
                    <input
                      required
                      type="tel"
                      placeholder="WhatsApp / Phone *"
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      className="px-3 py-2 rounded-xl bg-[#FAF8F4] border border-stone-300 text-xs text-slate-900 placeholder:text-slate-600 focus:outline-none focus:border-[#D4AF37]/70"
                    />
                    <button
                      type="submit"
                      disabled={savingLead}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#E5C76B] to-[#C49B2A] text-[#07090D] text-xs font-semibold hover:brightness-110 transition disabled:opacity-60"
                    >
                      <UserCheck className="w-3.5 h-3.5"/>
                      {savingLead ? 'Saving...' : 'Save & Continue'}
                    </button>
                  </div>

                  {leadError && (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-rose-700">
                      <span>{leadError}</span>
                      <a
                        href={buildWaHref()}
                        target="_blank"
                        rel="noreferrer"
                        className="underline text-emerald-700 font-semibold"
                      >
                        Send on WhatsApp instead
                      </a>
                    </div>
                  )}
                </form>
              )}
            </div>
          )}

          {/* Message Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-3 border-t border-stone-200 bg-[#F7F4EE] flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask in English or Hinglish (e.g., Tonk Road pe 25L plot)..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-[#FAF8F4] border border-stone-200 text-sm text-slate-900 placeholder:text-slate-600 focus:outline-none focus:border-[#D4AF37]/60"
            />
            <button
              type="submit"
              disabled={loading}
              aria-label="Send message"
              className="inline-flex items-center justify-center px-4 rounded-xl bg-[#D4AF37] text-[#07090D] font-semibold hover:bg-[#E5C76B] transition disabled:opacity-60"
            >
              <Send className="w-4 h-4"/>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}