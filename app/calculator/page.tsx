import TrackEvent from '@/components/TrackEvent';
import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import PlotCalculatorClient from '@/components/PlotCalculatorClient';
import { SITE_URL, toSafeJsonLd } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Jaipur Plot Cost, EMI & Gaj Converter | Jaipur PrimeEstate',
  description:
    'Estimate total plot purchase cost in sq. yd. (gaj), editable stamp duty & registry buffers, plot loan EMI, upfront cash, and area conversions for Jaipur plots.',
  alternates: { canonical: `${SITE_URL}/calculator` },
  openGraph: {
    title: 'Jaipur Plot Cost, EMI & Gaj Converter | Jaipur PrimeEstate',
    description:
      'Plan your Jaipur plot budget, registry buffer, and EMI with a printable cost sheet and 1-tap WhatsApp summary.',
    url: `${SITE_URL}/calculator`,
    siteName: 'Jaipur PrimeEstate',
    type: 'website',
  },
};

export default function CalculatorPage() {
  const breadcrumbJsonLd = {
    '@context': 'ht' + 'tps://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Plot Cost Calculator',
        item: `${SITE_URL}/calculator`,
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-slate-900 print:bg-white">
      <div className="print:hidden">
        <Navbar />
      </div>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8 print:py-2">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: toSafeJsonLd(breadcrumbJsonLd) }}
        />

        <header className="max-w-3xl space-y-2.5 print:hidden">
          <p className="text-xs uppercase tracking-[0.22em] text-[#9A7418] font-semibold">
            Buyer Planning Tool
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
            Plot Cost-Sheet, EMI &amp; Gaj Converter
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Calculate total outlay in sq. yd. (gaj), customize stamp duty and registration buffers,
            test plot-loan EMI scenarios, and share or print your cost sheet in one click.
          </p>
        </header>

        <TrackEvent eventType="calculator_view" path="/calculator" />
      <PlotCalculatorClient />
      </main>
    </div>
  );
}