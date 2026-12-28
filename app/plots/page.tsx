import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Compass, MapPin, MessageCircle } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { CORRIDORS, matchesCorridor } from '@/lib/corridors';
import { SITE_URL, createPublicSupabase, toSafeJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Browse Jaipur Plots by Corridor | Jaipur PrimeEstate',
  description:
    'Explore JDA and RERA approved plots across Tonk Road, Ajmer Road, Ring Road, Mahindra SEZ, Kota Highway, Bhilwara Highway, Jagatpura, and Pratap Nagar.',
  alternates: { canonical: `${SITE_URL}/plots` },
};

async function CorridorGrid() {
  const supabase = createPublicSupabase();
  const { data } = supabase
    ? await supabase
        .from('properties')
        .select('name, location, description')
        .neq('status', 'Sold')
    : { data: [] };

  const activeProperties = data || [];
  const WA_LINK = 'ht' + 'tps://wa.me/917054133390?text=' + encodeURIComponent(
    'Hi Jaipur PrimeEstate, please suggest verified plots in my preferred Jaipur corridor.'
  );

  return (
    <div className="space-y-10">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {CORRIDORS.map((corridor) => {
          const matchCount = activeProperties.filter((p) => matchesCorridor(p, corridor)).length;
          return (
            <Link
              key={corridor.slug}
              href={`/plots/${corridor.slug}`}
              className="group rounded-2xl border border-stone-200 bg-white p-5 flex flex-col justify-between gap-4 hover:border-[#D4AF37]/60 transition"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#8C6812]">
                    <MapPin className="w-3.5 h-3.5" />
                    Jaipur
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-stone-100 border border-stone-200 text-slate-700">
                    {matchCount > 0 ? `${matchCount} Active` : 'On Request'}
                  </span>
                </div>
                <h2 className="text-lg font-semibold text-slate-900 group-hover:text-[#8C6812] transition">
                  {corridor.name}
                </h2>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {corridor.tagline}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A7418]">
                Explore Plots <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition" />
              </span>
            </Link>
          );
        })}
      </div>

      <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#F4F0E8] p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-900">Not sure which corridor fits your budget?</p>
          <p className="text-xs text-slate-600 mt-0.5">
            Ask our 24/7 Hinglish AI Advisor or message Mr. Kedar Kholiya directly.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/#advisor"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-stone-100 border border-stone-300 text-xs font-semibold text-slate-900 hover:border-[#D4AF37]/50 transition"
          >
            <Compass className="w-3.5 h-3.5 text-[#9A7418]" />
            Ask AI Advisor
          </Link>
          <a
            href={WA_LINK}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#D4AF37] text-[#07090D] text-xs font-semibold hover:bg-[#E5C76B] transition"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            WhatsApp +91 7054133390
          </a>
        </div>
      </div>
    </div>
  );
}

export default function PlotsDirectoryPage() {
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Jaipur Corridors', item: `${SITE_URL}/plots` },
    ],
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-slate-900">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-10">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: toSafeJsonLd(breadcrumbJsonLd) }}
        />

        <div className="max-w-3xl space-y-3">
          <p className="text-xs uppercase tracking-[0.22em] text-[#9A7418] font-semibold">
            Jaipur Growth Corridors
          </p>
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-slate-900">
            Browse JDA &amp; RERA Plots by Location
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Compare verified residential and township corridors across Jaipur. Each hub lists
            matching active inventory, verification checks, and direct site-visit booking.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-44 rounded-2xl border border-stone-200 bg-[#F7F4EE] animate-pulse" />
              ))}
            </div>
          }
        >
          <CorridorGrid />
        </Suspense>
      </main>
    </div>
  );
}