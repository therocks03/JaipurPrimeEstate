import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { SITE_URL, createPublicSupabase, toSafeJsonLd } from '@/lib/seo';

const FALLBACK_PLOT_IMG =
  'ht' + 'tps://images.unsplash.com/photo-1582407947304-fd86f028f716?w=1200&q=80';
const WA_ORIGIN = 'ht' + 'tps://wa.me';

interface PropertyListRow {
  id: number;
  slug: string;
  name: string;
  price: string | null;
  plot_size: string | null;
  location: string | null;
  tag: string | null;
  road_width: string | null;
  status: string | null;
  image_url: string | null;
}

export const metadata: Metadata = {
  title: 'All Active Plots in Jaipur | Jaipur PrimeEstate',
  description:
    'Browse all verified JDA and RERA approved residential and township plots across Jaipur, including Tonk Road, Ajmer Road, Ring Road, and Jagatpura.',
  alternates: { canonical: `${SITE_URL}/property` },
  openGraph: {
    title: 'All Active Plots in Jaipur | Jaipur PrimeEstate',
    description:
      'Verified residential and township plots currently available across Jaipur growth corridors.',
    url: `${SITE_URL}/property`,
    siteName: 'Jaipur PrimeEstate',
    type: 'website',
  },
};

async function PropertyCatalog() {
  const supabase = createPublicSupabase();
  const { data } = supabase
    ? await supabase
        .from('properties')
        .select('id, slug, name, price, plot_size, location, tag, road_width, status, image_url')
        .neq('status', 'Sold')
        .order('created_at', { ascending: false })
    : { data: [] };

  const properties = (data || []) as PropertyListRow[];
  const waHref =
    `${WA_ORIGIN}/917054133390?text=` +
    encodeURIComponent(
      'Hi Jaipur PrimeEstate, I was browsing your active plots list and would like details on available options.'
    );

  return (
    <div className="space-y-10">
      {properties.length > 0 ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {properties.map((p) => (
            <Link
              key={p.id}
              href={`/property/${p.slug}`}
              className="group rounded-2xl overflow-hidden border border-stone-200 bg-white hover:border-[#D4AF37]/70 transition flex flex-col shadow-sm"
            >
              <div className="relative">
                <img
                  src={p.image_url || FALLBACK_PLOT_IMG}
                  alt={p.name}
                  className="w-full h-48 object-cover group-hover:scale-105 transition duration-500"
                />
                <span className="absolute top-3 right-3 rounded-full bg-emerald-50/95 border border-emerald-300 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-800">
                  {p.status || 'Available'}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  {p.tag && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#8C6812]">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {p.tag}
                    </span>
                  )}
                  <h2 className="text-lg font-semibold text-slate-900 group-hover:text-[#8C6812] transition line-clamp-2">
                    {p.name}
                  </h2>
                  <p className="inline-flex items-center gap-1 text-xs text-slate-600">
                    <MapPin className="w-3.5 h-3.5 text-[#9A7418] shrink-0" />
                    <span className="truncate">{p.location || 'Jaipur'}</span>
                  </p>
                </div>

                <div className="flex items-center justify-between pt-3.5 border-t border-stone-200 text-xs gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#8C6812] truncate">
                      {p.price || 'Price on Request'}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {p.plot_size || 'Flexible plot size'}
                      {p.road_width ? ` · ${p.road_width}` : ''}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-900 shrink-0">
                    Details
                    <ArrowRight className="w-3.5 h-3.5 text-[#9A7418] group-hover:translate-x-0.5 transition" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center space-y-3">
          <h2 className="text-lg font-semibold text-slate-900">
            No public listings available right now
          </h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Reach out on WhatsApp for upcoming launches and verified off-market plots across Jaipur.
          </p>
        </div>
      )}

      <div className="rounded-2xl border border-[#D4AF37]/40 bg-white p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-900">
            Prefer browsing by Jaipur corridor?
          </p>
          <p className="text-xs text-slate-600 mt-0.5">
            Compare Tonk Road, Ajmer Road, Ring Road, Mahindra SEZ, and more.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/plots"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FAF8F4] border border-stone-300 text-xs font-semibold text-slate-900 hover:border-[#D4AF37]/60 transition"
          >
            Browse Corridors
            <ArrowRight className="w-3.5 h-3.5 text-[#9A7418]" />
          </Link>
          <a
            href={waHref}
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

export default function PropertiesIndexPage() {
  const breadcrumbJsonLd = {
    '@context': 'ht' + 'tps://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Properties', item: `${SITE_URL}/property` },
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

        <header className="max-w-3xl space-y-3">
          <p className="text-xs uppercase tracking-[0.22em] text-[#9A7418] font-semibold">
            Verified Live Inventory
          </p>
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-slate-900">
            Active Plots in Jaipur
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Explore current JDA and RERA approved residential and township plots. Open any listing
            for layout details, brochure downloads, and direct site-visit scheduling.
          </p>
        </header>

        <Suspense
          fallback={
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div
                  key={i}
                  className="h-72 rounded-2xl border border-stone-200 bg-white animate-pulse"
                />
              ))}
            </div>
          }
        >
          <PropertyCatalog />
        </Suspense>
      </main>
    </div>
  );
}