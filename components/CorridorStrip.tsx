import Link from 'next/link';
import { ArrowRight, BookOpen, Calculator, Calendar, MapPin, Scale } from 'lucide-react';
import { CORRIDORS } from '@/lib/corridors';

export default function CorridorStrip() {
  return (
    <section
      id="corridors"
      className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-t border-stone-200 space-y-8"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-[#9A7418] font-semibold">
            <MapPin className="w-3.5 h-3.5" />
            Jaipur Growth Corridors
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
            Browse Plots by Location
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Link
            href="/visit"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C6812] hover:underline"
          >
            <Calendar className="w-3.5 h-3.5 text-[#9A7418]" />
            Book Site Visit
          </Link>
          <Link
            href="/calculator"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-[#8C6812] transition"
          >
            <Calculator className="w-3.5 h-3.5 text-[#9A7418]" />
            Cost Calculator
          </Link>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-[#8C6812] transition"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#9A7418]" />
            Buyer Guides
          </Link>
          <Link
            href="/compare"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-[#8C6812] transition"
          >
            <Scale className="w-3.5 h-3.5 text-[#9A7418]" />
            Compare Plots
          </Link>
          <Link
            href="/plots"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C6812] hover:underline"
          >
            View All Corridors
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {CORRIDORS.map((corridor) => (
          <Link
            key={corridor.slug}
            href={`/plots/${corridor.slug}`}
            className="group rounded-xl border border-stone-200 bg-white px-4 py-3.5 hover:border-[#D4AF37]/60 transition flex items-center justify-between gap-2"
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 group-hover:text-[#8C6812] transition truncate">
                {corridor.name}
              </p>
              <p className="text-[11px] text-slate-600 truncate">Jaipur Plots</p>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-[#9A7418] shrink-0 group-hover:translate-x-0.5 transition" />
          </Link>
        ))}
      </div>

      <div className="pt-4 border-t border-stone-200/80 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
        <span>Jaipur PrimeEstate · Managed by Mr. Kedar Kholiya (+91 7054133390)</span>
        <div className="flex flex-wrap items-center gap-4">
          <Link href="/about" className="hover:text-[#8C6812] transition">
            About &amp; Verification
          </Link>
          <Link href="/privacy-policy" className="hover:text-[#8C6812] transition">
            Privacy Policy
          </Link>
          <Link href="/terms" className="hover:text-[#8C6812] transition">
            Terms &amp; Disclaimers
          </Link>
        </div>
      </div>
    </section>
  );
}