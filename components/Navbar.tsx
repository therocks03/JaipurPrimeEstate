'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, MessageCircle, X } from 'lucide-react';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const waHref =
    'https://wa.me/917054133390?text=Hi%20Jaipur%20PrimeEstate%2C%20I%20am%20interested%20in%20JDA%20approved%20plots%20in%20Jaipur.';

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200 bg-[#FAF8F4]/90 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link className="flex items-center gap-2.5 group" href="/">
          <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#E5C76B] to-[#9E7B23] text-[#07090D] font-bold text-xs flex items-center justify-center tracking-tighter shadow-lg shadow-[#D4AF37]/20">
            JP
          </span>
          <div className="leading-none">
            <span className="block text-sm sm:text-base font-semibold tracking-tight text-slate-900 group-hover:text-[#8C6812] transition">
              Jaipur PrimeEstate
            </span>
            <span className="block text-[10px] uppercase tracking-[0.22em] text-[#9A7418]/80 mt-0.5">
              JDA &amp; RERA Verified
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm text-slate-700">
          <Link className="hover:text-slate-900 transition" href="/#properties">
            Inventory
          </Link>
          <Link className="hover:text-slate-900 transition" href="/#advisor">
            AI Advisor
          </Link>
          <Link className="hover:text-slate-900 transition" href="/#calculator">
            Calculator
          </Link>
          <Link className="hover:text-slate-900 transition" href="/#insights">
            Insights
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <Link className="text-xs font-medium px-3 py-1.5 rounded-lg border border-stone-300 text-slate-700 hover:border-[#D4AF37]/60 hover:text-[#8C6812] transition" href="/admin">
            Admin
          </Link>
          <a
            href={waHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-lg bg-[#D4AF37] text-[#07090D] hover:bg-[#E5C76B] transition"
          >
            <MessageCircle className="w-3.5 h-3.5"/>
            WhatsApp
          </a>
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          className="md:hidden p-2 rounded-lg border border-stone-200 text-slate-800"
        >
          {open ? <X className="w-5 h-5"/> : <Menu className="w-5 h-5"/>}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-stone-200 bg-[#FAF8F4]/95 px-4 py-4 space-y-3 text-sm">
          <Link onClick={() => setOpen(false)} href="/#properties" className="block text-slate-800 py-1">
            Inventory
          </Link>
          <Link onClick={() => setOpen(false)} href="/#advisor" className="block text-slate-800 py-1">
            AI Advisor
          </Link>
          <Link onClick={() => setOpen(false)} href="/#calculator" className="block text-slate-800 py-1">
            Calculator
          </Link>
          <Link onClick={() => setOpen(false)} href="/#insights" className="block text-slate-800 py-1">
            Insights
          </Link>
          <Link onClick={() => setOpen(false)} href="/admin" className="block text-[#8C6812] py-1">
            Admin Console
          </Link>
          <a
            href={waHref}
            target="_blank"
            rel="noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 py-2.5 rounded-lg bg-[#D4AF37] text-[#07090D] font-semibold"
          >
            <MessageCircle className="w-4 h-4"/>
            WhatsApp +91 7054133390
          </a>
        </div>
      )}
    </header>
  );
}