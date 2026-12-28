'use client';

import { useState } from 'react';
import { Home, ShieldCheck, Sparkles } from 'lucide-react';

interface Concept {
  title: string;
  style: string;
  layout: string;
  vastu_note: string;
  ideal_for: string;
}

const VERIFY_ITEMS = [
  {
    q: 'What is 90B / 90A conversion?',
    a: 'Legal conversion of agricultural land to non-agricultural status in Rajasthan prior to JDA scheme approval and patta issuance.',
  },
  {
    q: 'How do I verify a RERA number?',
    a: 'Look up the registration number or promoter name directly on the official RERA Rajasthan portal to check approvals and timelines.',
  },
  {
    q: 'What documents should I inspect?',
    a: 'Request the JDA patta, approved township layout map, RERA registration details (where applicable), and title chain before booking.',
  },
];

export default function PlotVisionPanel({
  property,
}: {
  property: {
    name: string;
    plot_size: string | null;
    road_width: string | null;
    location: string | null;
    type: string | null;
    rera_number: string | null;
  };
}) {
  const [concepts, setConcepts] = useState<Concept[] | null>(null);
  const [loading, setLoading] = useState(false);

  const loadConcepts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'plot_concepts', property }),
      });
      const data = await res.json().catch(() => ({}));
      if (Array.isArray(data.concepts)) {
        setConcepts(data.concepts);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Plot-to-Home Concept Engine */}
      <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#F4F0E8] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-[#9A7418] font-semibold">
              <Sparkles className="w-3.5 h-3.5"/>
              AI Plot-to-Home Studio
            </p>
            <h2 className="text-xl font-semibold text-slate-900 mt-1">
              Visualize What You Can Build Here
            </h2>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={loadConcepts}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D4AF37] text-[#07090D] text-xs font-semibold hover:bg-[#E5C76B] transition disabled:opacity-60"
          >
            <Home className="w-4 h-4"/>
            {loading ? 'Generating...' : concepts ? 'Regenerate Concepts' : 'See 3 Home Designs'}
          </button>
        </div>

        {concepts && (
          <div className="grid md:grid-cols-3 gap-4">
            {concepts.map((c, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-stone-200 bg-white p-4 space-y-2.5"
              >
                <span className="text-[10px] uppercase tracking-wider text-sky-700 font-semibold">
                  {c.style}
                </span>
                <h3 className="text-sm font-semibold text-slate-900">{c.title}</h3>
                <p className="text-xs text-slate-700 leading-relaxed">{c.layout}</p>
                {c.vastu_note && (
                  <p className="text-[11px] text-[#8C6812]/90 pt-2 border-t border-stone-200/70">
                    Orientation: {c.vastu_note}
                  </p>
                )}
                {c.ideal_for && (
                  <p className="text-[11px] text-slate-600">Ideal for: {c.ideal_for}</p>
                )}
              </div>
            ))}
          </div>
        )}

        <p className="text-[11px] text-slate-500">
          Concept ideas are for visualization only—confirm setbacks, FAR, and sanctioned building plans with a licensed architect and JDA bylaws.
        </p>
      </div>

      {/* Buyer-Trust Verification Guide */}
      <div className="rounded-2xl border border-stone-200 bg-[#F7F4EE] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-slate-900 inline-flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700"/>
            Buyer Verification Guide
          </h2>
          {property.rera_number && (
            <span className="text-xs px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-300 text-emerald-700">
              RERA: {property.rera_number}
            </span>
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          {VERIFY_ITEMS.map((item) => (
            <div key={item.q} className="rounded-xl bg-white border border-stone-200/70 p-4">
              <h3 className="text-xs font-semibold text-[#8C6812]">{item.q}</h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}