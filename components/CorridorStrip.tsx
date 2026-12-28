import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import { CORRIDORS } from '@/lib/corridors';

export default function CorridorStrip() {
  return (
    <section
      id="corridors"
      className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-t border-white/10"
    >
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div className="space-y-1.5">
          <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-[#D4AF37] font-semibold">
            <MapPin className="w-3.5 h-3.5" />
            Jaipur Growth Corridors
          </p>
          <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
            Browse Plots by Location
          </h2>
        </div>

        <Link
          href="/plots"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E5C76B] hover:underline"
        >
          View All Corridors
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {CORRIDORS.map((corridor) => (
          <Link
            key={corridor.slug}
            href={`/plots/${corridor.slug}`}
            className="group rounded-xl border border-white/10 bg-[#0D1117] px-4 py-3.5 hover:border-[#D4AF37]/60 transition flex items-center justify-between gap-2"
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white group-hover:text-[#E5C76B] transition truncate">
                {corridor.name}
              </p>
              <p className="text-[11px] text-slate-400 truncate">Jaipur Plots</p>
            </div>
            <ArrowRight className="w-3.5 h-3.5 text-[#D4AF37] shrink-0 group-hover:translate-x-0.5 transition" />
          </Link>
        ))}
      </div>
    </section>
  );
}