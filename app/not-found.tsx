import Link from 'next/link';
import { ArrowRight, Calculator, Compass, Home, MessageCircle } from 'lucide-react';
import Navbar from '@/components/Navbar';

const WA_HREF =
  'ht' +
  'tps://wa.me/917054133390?text=' +
  encodeURIComponent('Hi Jaipur PrimeEstate, I was looking for a plot page that moved. Please share active options.');

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#FAF8F4] text-slate-900">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-24 text-center space-y-6">
        <p className="text-xs uppercase tracking-[0.24em] text-[#9A7418] font-semibold">
          Page Not Found · 404
        </p>
        <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-slate-900">
          This listing or link is no longer here
        </h1>
        <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
          The plot may have been marked sold, renamed, or moved. Use one of the quick paths below
          to explore active JDA and RERA approved plots across Jaipur.
        </p>

        <div className="grid sm:grid-cols-2 gap-3 max-w-xl mx-auto pt-4 text-left">
          <Link
            href="/property"
            className="rounded-2xl border border-stone-200 bg-white p-4 hover:border-[#D4AF37]/70 transition flex items-center justify-between gap-2"
          >
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Home className="w-4 h-4 text-[#9A7418]" />
              Active Plots
            </span>
            <ArrowRight className="w-4 h-4 text-[#9A7418]" />
          </Link>
          <Link
            href="/plots"
            className="rounded-2xl border border-stone-200 bg-white p-4 hover:border-[#D4AF37]/70 transition flex items-center justify-between gap-2"
          >
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Compass className="w-4 h-4 text-[#9A7418]" />
              Jaipur Corridors
            </span>
            <ArrowRight className="w-4 h-4 text-[#9A7418]" />
          </Link>
          <Link
            href="/calculator"
            className="rounded-2xl border border-stone-200 bg-white p-4 hover:border-[#D4AF37]/70 transition flex items-center justify-between gap-2"
          >
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Calculator className="w-4 h-4 text-[#9A7418]" />
              Plot Cost Calculator
            </span>
            <ArrowRight className="w-4 h-4 text-[#9A7418]" />
          </Link>
          <a
            href={WA_HREF}
            target="_blank"
            rel="noreferrer"
            className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 hover:bg-emerald-100 transition flex items-center justify-between gap-2"
          >
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-800">
              <MessageCircle className="w-4 h-4" />
              WhatsApp Desk
            </span>
            <ArrowRight className="w-4 h-4 text-emerald-800" />
          </a>
        </div>

        <Link
          href="/"
          className="inline-block pt-4 text-xs font-semibold text-[#8C6812] hover:underline"
        >
          Return to Homepage
        </Link>
      </main>
    </div>
  );
}