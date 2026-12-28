'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Bot, MessageCircle, Send, Sparkles } from 'lucide-react';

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

const QUICK_QUESTIONS = [
  'What is 90B approval?',
  'How do I verify a RERA number?',
  'Tonk Road pe JDA plot hai kya?',
  'Documents needed for plot loan',
];

export default function AiAdvisorWidget({
  properties,
}: {
  properties: AdvisorPropertyRef[];
}) {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      text: 'Namaste! I am the Jaipur PrimeEstate AI Advisor. Ask me in English or Hinglish about active JDA/RERA approved plots, corridors, 90B conversion, or plot loan checklists.',
    },
  ]);

  const propertyMap = useMemo(() => {
    return new Map(properties.map((p) => [p.id, p]));
  }, [properties]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text: trimmed }]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'advisor_chat', message: trimmed }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: 'I could not reach the advisor right now. You can WhatsApp +91 7054133390 directly for an instant reply.',
          },
        ]);
        return;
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
          text: 'Network error. Please retry or message +91 7054133390 on WhatsApp.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="advisor" className="max-w-7xl mx-auto px-4 sm:px-6 py-20 border-t border-white/10">
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-5">
          <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-sky-400 font-semibold">
            <Bot className="w-3.5 h-3.5"/>
            24/7 Hinglish Concierge
          </p>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white">
            Ask Anything Before You Step On Site
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            Whether it is late night or between meetings, get fast clarity on active Jaipur listings,
            JDA &amp; RERA verification steps, 90B approval basics, and loan documents—then hand off
            directly to Mr. Kedar Kholiya when you are ready for a site visit.
          </p>

          <div className="flex flex-wrap gap-2 pt-2">
            {QUICK_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendMessage(q)}
                className="text-xs px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-slate-300 hover:border-[#D4AF37]/60 hover:text-[#E5C76B] transition text-left"
              >
                {q}
              </button>
            ))}
          </div>

          <a
            href="https://wa.me/917054133390?text=Hi%20Mr.%20Kedar%20Kholiya%2C%20I%20want%20to%20schedule%20a%20site%20visit%20in%20Jaipur."
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-300 hover:text-emerald-200 pt-2"
          >
            <MessageCircle className="w-4 h-4"/>
            Prefer talking directly? WhatsApp +91 7054133390
          </a>
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#0D1117] overflow-hidden shadow-2xl shadow-black/40">
          <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
            <div className="flex items-center gap-2 text-xs font-medium text-white">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]"/>
              PrimeEstate AI Advisor
            </div>
            <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-emerald-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Live
            </span>
          </div>

          <div className="p-5 space-y-4 max-h-[380px] overflow-y-auto">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[#D4AF37] text-[#07090D] font-medium'
                      : 'bg-white/[0.05] border border-white/10 text-slate-200'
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
                        <Link className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-[#D4AF37]/10 border border-[#D4AF37]/40 text-[#E5C76B] hover:bg-[#D4AF37]/20 transition" href={`/property/${prop.slug}`} key={id}>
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
              <div className="text-xs text-slate-400 px-1">Thinking across active Jaipur listings...</div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="p-3 border-t border-white/10 bg-white/[0.02] flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask in English or Hinglish..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-[#07090D] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#D4AF37]/60"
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