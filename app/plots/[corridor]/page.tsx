import TrackEvent from '@/components/TrackEvent';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  MapPin,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import LeadCaptureForm from '@/components/LeadCaptureForm';
import { CORRIDORS, getCorridorBySlug, matchesCorridor } from '@/lib/corridors';
import { SITE_URL, createPublicSupabase, toSafeJsonLd } from '@/lib/seo';

const FALLBACK_PLOT_IMG =
  'ht' + 'tps://images.unsplash.com/photo-1582407947304-fd86f028f716?w=1200&q=80';

export async function generateStaticParams() {
  return CORRIDORS.map((c) => ({ corridor: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ corridor: string }>;
}): Promise<Metadata> {
  const { corridor: slug } = await params;
  const corridor = getCorridorBySlug(slug);
  if (!corridor) {
    return { title: 'Jaipur Plots | Jaipur PrimeEstate' };
  }

  const canonicalUrl = `${SITE_URL}/plots/${corridor.slug}`;
  return {
    title: `${corridor.seoTitle} | Jaipur PrimeEstate`,
    description: corridor.overview.slice(0, 158),
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: `${corridor.seoTitle} | Jaipur PrimeEstate`,
      description: corridor.tagline,
      url: canonicalUrl,
      siteName: 'Jaipur PrimeEstate',
      type: 'website',
    },
  };
}

interface PropertyCardRow {
  id: number;
  slug: string;
  name: string;
  price: string | null;
  plot_size: string | null;
  location: string | null;
  tag: string | null;
  road_width: string | null;
  image_url: string | null;
  description: string | null;
}

async function CorridorContent({
  params,
}: {
  params: Promise<{ corridor: string }>;
}) {
  const { corridor: slug } = await params;
  const corridor = getCorridorBySlug(slug);
  if (!corridor) notFound();

  const supabase = createPublicSupabase();
  const { data } = supabase
    ? await supabase
        .from('properties')
        .select('id, slug, name, price, plot_size, location, tag, road_width, image_url, description')
        .neq('status', 'Sold')
        .order('created_at', { ascending: false })
    : { data: [] };

  const allActive = (data || []) as PropertyCardRow[];
  const matched = allActive.filter((p) => matchesCorridor(p, corridor));
  const otherCorridors = CORRIDORS.filter((c) => c.slug !== corridor.slug);

  const waHref =
    'ht' +
    'tps://wa.me/917054133390?text=' +
    encodeURIComponent(
      `Hi Jaipur PrimeEstate, I am looking for verified plots in ${corridor.name}, Jaipur. Please share options and site visit timings.`
    );

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Jaipur Corridors', item: `${SITE_URL}/plots` },
          {
            '@type': 'ListItem',
            position: 3,
            name: corridor.name,
            item: `${SITE_URL}/plots/${corridor.slug}`,
          },
        ],
      },
      {
        '@type': 'CollectionPage',
        name: corridor.seoTitle,
        description: corridor.overview,
        url: `${SITE_URL}/plots/${corridor.slug}`,
      },
      {
        '@type': 'FAQPage',
        mainEntity: corridor.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: f.a,
          },
        })),
      },
    ],
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toSafeJsonLd(jsonLd) }}
      />

      <TrackEvent eventType="corridor_view" path={`/plots/${corridor.slug}`} corridorSlug={corridor.slug} />
      <Link
      href="/plots"
        className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-[#8C6812] transition"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        All Jaipur Corridors
      </Link>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-10">
          <header className="space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-1 text-xs font-medium text-[#8C6812]">
              <MapPin className="w-3.5 h-3.5" />
              {corridor.name}, Jaipur
            </span>
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
              {corridor.seoTitle}
            </h1>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              {corridor.overview}
            </p>
          </header>

          {/* Matching Listings */}
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-semibold text-slate-900">
                {matched.length > 0
                  ? `Active Listings in ${corridor.name} (${matched.length})`
                  : `Upcoming & Off-Market Options — ${corridor.name}`}
              </h2>
              <a
                href={waHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Ask on WhatsApp
              </a>
            </div>

            {matched.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-4">
                {matched.map((p) => (
                  <Link
                    key={p.id}
                    href={`/property/${p.slug}`}
                    className="group rounded-2xl overflow-hidden border border-stone-200 bg-white hover:border-[#D4AF37]/60 transition flex flex-col"
                  >
                    <img
                      src={p.image_url || FALLBACK_PLOT_IMG}
                      alt={p.name}
                      className="w-full h-44 object-cover group-hover:scale-105 transition duration-500"
                    />
                    <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                      <div className="space-y-1.5">
                        {p.tag && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-[#8C6812]">
                            <ShieldCheck className="w-3 h-3" />
                            {p.tag}
                          </span>
                        )}
                        <h3 className="text-base font-semibold text-slate-900 group-hover:text-[#8C6812] transition">
                          {p.name}
                        </h3>
                        <p className="text-xs text-slate-600">{p.location || corridor.name}</p>
                      </div>
                      <div className="flex items-center justify-between pt-3 border-t border-stone-200 text-xs">
                        <span className="font-semibold text-[#8C6812]">
                          {p.price || 'Price on Request'}
                        </span>
                        <span className="inline-flex items-center gap-1 text-slate-700">
                          {p.plot_size || 'View Details'}
                          <ArrowRight className="w-3.5 h-3.5 text-[#9A7418]" />
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-stone-200 bg-white p-6 space-y-3">
                <p className="text-sm text-slate-700 leading-relaxed">
                  No public listings are currently tagged under {corridor.name}, though verified
                  plots and upcoming launches are frequently shared directly over WhatsApp. Submit
                  your budget and plot size in the form to receive matching options.
                </p>
                {allActive.length > 0 && (
                  <Link
                    href="/#properties"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C6812] hover:underline"
                  >
                    Browse all {allActive.length} active Jaipur listings
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            )}
          </section>

          {/* Buyer Checklist */}
          <section className="rounded-2xl border border-stone-200 bg-[#F7F4EE] p-6 space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">
              Buyer Verification Checklist for {corridor.name}
            </h2>
            <ul className="space-y-2.5">
              {corridor.buyerTips.map((tip, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-slate-700">
                  <CheckCircle2 className="w-4 h-4 text-[#9A7418] shrink-0 mt-0.5" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* FAQs */}
          <section className="space-y-3">
            <h2 className="text-lg font-semibold text-slate-900">Common Questions</h2>
            <div className="space-y-3">
              {corridor.faqs.map((faq, i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-stone-200 bg-white p-5 space-y-1.5"
                >
                  <h3 className="text-sm font-semibold text-slate-900">{faq.q}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{faq.a}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
          <LeadCaptureForm
            defaultInterest={`${corridor.name} Plots`}
            source={`corridor:${corridor.slug}`}
            title={`Request ${corridor.name} Options`}
          />
          <div className="rounded-2xl border border-stone-200 bg-white p-4 space-y-3">
            <p className="text-[11px] uppercase tracking-wider text-slate-600 font-semibold">
              Other Jaipur Corridors
            </p>
            <div className="flex flex-wrap gap-2">
              {otherCorridors.map((other) => (
                <Link
                  key={other.slug}
                  href={`/plots/${other.slug}`}
                  className="text-xs px-3 py-1.5 rounded-lg bg-[#F1EDE4] border border-stone-200 text-slate-700 hover:border-[#D4AF37]/50 hover:text-[#8C6812] transition"
                >
                  {other.name}
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}

export default function CorridorPage({
  params,
}: {
  params: Promise<{ corridor: string }>;
}) {
  return (
    <div className="min-h-screen bg-[#FAF8F4] text-slate-900">
      <Navbar />
      <Suspense
        fallback={
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
            <div className="h-80 rounded-3xl border border-stone-200 bg-[#F7F4EE] animate-pulse" />
          </div>
        }
      >
        <CorridorContent params={params} />
      </Suspense>
    </div>
  );
}