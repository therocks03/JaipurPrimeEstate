'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Check, Scale } from 'lucide-react';
import {
  COMPARE_EVENT,
  MAX_COMPARE,
  readShortlist,
  toggleShortlist,
} from '@/lib/compare';

export default function CompareButton({ slug }: { slug: string }) {
  const [saved, setSaved] = useState(false);
  const [count, setCount] = useState(0);
  const [limitMsg, setLimitMsg] = useState('');

  useEffect(() => {
    const sync = () => {
      const list = readShortlist();
      setSaved(list.includes(slug));
      setCount(list.length);
    };
    queueMicrotask(sync);
    window.addEventListener(COMPARE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(COMPARE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, [slug]);

  const handleToggle = () => {
    const result = toggleShortlist(slug);
    if (result.limitReached) {
      setLimitMsg(`Max ${MAX_COMPARE} plots. Remove one in Compare.`);
      setTimeout(() => setLimitMsg(''), 3500);
      return;
    }
    setLimitMsg('');
    setSaved(result.added);
    setCount(result.slugs.length);
  };

  return (
    <div className="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleToggle}
        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
          saved
            ? 'bg-[#D4AF37] border-[#D4AF37] text-[#07090D]'
            : 'bg-white border-stone-300 text-slate-800 hover:border-[#D4AF37]/70 hover:text-[#8C6812]'
        }`}
      >
        {saved ? <Check className="w-3.5 h-3.5" /> : <Scale className="w-3.5 h-3.5 text-[#9A7418]" />}
        {saved ? 'Shortlisted' : 'Add to Compare'}
      </button>

      {saved && count > 0 && (
        <Link
          href="/compare"
          className="text-xs font-semibold text-[#8C6812] hover:underline"
        >
          Compare ({count})
        </Link>
      )}

      {limitMsg && (
        <span className="text-[11px] font-medium text-rose-700">{limitMsg}</span>
      )}
    </div>
  );
}