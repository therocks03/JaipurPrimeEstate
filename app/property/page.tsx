import { Suspense } from 'react';
import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import CompareTray from '@/components/CompareTray';
import PropertyCatalogClient from '@/components/PropertyCatalogClient';
import { SITE_URL, createPublicSupabase, toSafeJsonLd } from '@/lib/seo';
import type { PropertyCardItem } from '@/lib/property-utils';

export const metadata: Metadata = {
  title: 'All Active Plots in Jaipur — Filter by Corridor & Approval | Jaipur PrimeEstate',
  description:
    'Search and compare verified JDA and RERA approved residential and township plots across Tonk Road, Ajmer Road, Ring Road, Mahindra SEZ, Jagatpura, and Pratap Nagar.',
  alternates: { canonical: `${SITE_URL}/property` },
  openGraph: {
    title: 'All Active Plots in Jaipur | Jaipur PrimeEstate',
    description:
      'Filter verified Jaipur plots by growth corridor, approval tag, and price with instant PDF brochures and side-by-side compare.',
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
        .select(
          'id, slug, name, price, plot_size, location, tag, road_width, rera_number, status, image_url'
        )
        .neq('status', 'Sold')
        .order('created_at', { ascending: false })
    : { data: [] };

  const properties = (data || []) as PropertyCardItem[];
  return <PropertyCatalogClient properties={properties} />;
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
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-8">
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
            Filter active JDA and RERA approved plots by corridor, approval status, or budget,
            shortlist up to 4 plots side-by-side, and download A4 PDF brochures directly.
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
      <CompareTray />
    </div>
  );
}