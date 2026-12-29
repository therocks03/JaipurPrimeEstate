import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, MessageCircle } from 'lucide-react';
import Navbar from '@/components/Navbar';
import BlogHubClient, { type BlogListItem } from '@/components/BlogHubClient';
import { SITE_URL, createPublicSupabase, toSafeJsonLd } from '@/lib/seo';

const WA_ORIGIN = 'ht' + 'tps://wa.me';

export const metadata: Metadata = {
  title: 'Jaipur Real Estate Buyer Guides & Market Insights | Jaipur PrimeEstate',
  description:
    'Practical guides on JDA & RERA plot verification, 90B conversion, corridor comparisons, registry planning, and home-buying checklists across Jaipur.',
  alternates: { canonical: `${SITE_URL}/blog` },
  openGraph: {
    title: 'Jaipur Real Estate Buyer Guides | Jaipur PrimeEstate',
    description:
      'Clear, practical checklists and local corridor insights for plot buyers in Jaipur.',
    url: `${SITE_URL}/blog`,
    siteName: 'Jaipur PrimeEstate',
    type: 'website',
  },
};

async function BlogCatalog() {
  const supabase = createPublicSupabase();
  const { data } = supabase
    ? await supabase
        .from('blogs')
        .select('id, slug, title, category, author, read_time, date_label, img, excerpt')
        .eq('status', 'published')
        .order('created_at', { ascending: false })
    : { data: [] };

  const blogs = (data || []) as BlogListItem[];
  const waHref =
    `${WA_ORIGIN}/917054133390?text=` +
    encodeURIComponent(
      'Hi Jaipur PrimeEstate, I have a question about JDA/RERA verification or buying a plot in Jaipur.'
    );

  return (
    <div className="space-y-10">
      <BlogHubClient blogs={blogs} />

      <div className="rounded-2xl border border-[#D4AF37]/40 bg-white p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-900">
            Planning your purchase budget?
          </p>
          <p className="text-xs text-slate-600 mt-0.5">
            Estimate total plot cost, registry buffer, and EMI using our Jaipur Gaj Calculator.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/calculator"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FAF8F4] border border-stone-300 text-xs font-semibold text-slate-900 hover:border-[#D4AF37]/60 transition"
          >
            Open Cost Calculator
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

export default function BlogIndexPage() {
  const jsonLd = {
    '@context': 'ht' + 'tps://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Buyer Guides', item: `${SITE_URL}/blog` },
        ],
      },
      {
        '@type': 'CollectionPage',
        name: 'Jaipur Real Estate Buyer Guides & Market Insights',
        url: `${SITE_URL}/blog`,
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-slate-900">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-10">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: toSafeJsonLd(jsonLd) }}
        />

        <header className="max-w-3xl space-y-3">
          <p className="text-xs uppercase tracking-[0.22em] text-[#9A7418] font-semibold">
            Jaipur Knowledge Hub
          </p>
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-slate-900">
            Buyer Guides &amp; Market Insights
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Plain-English checklists covering JDA patta verification, RERA due diligence, 90B
            conversion, and corridor fundamentals before you commit to a plot in Jaipur.
          </p>
        </header>

        <Suspense
          fallback={
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-72 rounded-2xl border border-stone-200 bg-white animate-pulse"
                />
              ))}
            </div>
          }
        >
          <BlogCatalog />
        </Suspense>
      </main>
    </div>
  );
}