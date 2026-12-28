'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Scale, X } from 'lucide-react';
import { COMPARE_EVENT, readShortlist, writeShortlist } from '@/lib/compare';

export default function CompareTray() {
  const [slugs, setSlugs] = useState<string[]>([]);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const sync = () => {
      const list = readShortlist();
      setSlugs(list);
      if (list.length > 0) setHidden(false);
    };
    queueMicrotask(sync);
    window.addEventListener(COMPARE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(COMPARE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  if (slugs.length === 0 || hidden) return null;

  return (
    <div className="fixed bottom-4 inset-x-0 z-40 px-4 pointer-events-none print:hidden">
      <div className="max-w-lg mx-auto pointer-events-auto rounded-2xl border border-[#D4AF37]/60 bg-white/95 backdrop-blur px-4 py-3 shadow-lg shadow-stone-300/70 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-xl bg-[#D4AF37]/20 text-[#8C6812] flex items-center justify-center shrink-0">
            <Scale className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-900 truncate">
              {slugs.length} plot{slugs.length === 1 ? '' : 's'} shortlisted
            </p>
            <button
              type="button"
              onClick={() => writeShortlist([])}
              className="text-[11px] text-slate-500 hover:text-rose-700 underline"
            >
              Clear all
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/compare"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#D4AF37] text-[#07090D] text-xs font-semibold hover:bg-[#E5C76B] transition"
          >
            Compare
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => setHidden(true)}
            aria-label="Dismiss shortlist bar"
            className="p-1.5 rounded-lg text-slate-500 hover:bg-stone-100 hover:text-slate-900 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}