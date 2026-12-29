import TrackEvent from '@/components/TrackEvent';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowLeft,
  FileDown,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { SITE_URL, createPublicSupabase, toSafeJsonLd } from '@/lib/seo';
import Navbar from '@/components/Navbar';
import LeadCaptureForm from '@/components/LeadCaptureForm';
import PlotVisionPanel from '@/components/PlotVisionPanel';
import CompareButton from '@/components/CompareButton';
import CompareTray from '@/components/CompareTray';
import RelatedPlots from '@/components/RelatedPlots';

const FALLBACK_PLOT_IMG =
  'ht' + 'tps://images.unsplash.com/photo-1582407947304-fd86f028f716?w=1400&q=80';
const WA_ORIGIN = 'ht' + 'tps://wa.me';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = createPublicSupabase();
  if (!supabase) {
    return { title: 'Property Details | Jaipur PrimeEstate' };
  }

  const { data: property } = await supabase
    .from('properties')
    .select('name, location, price, plot_size, tag, description, image_url')
    .eq('slug', slug)
    .maybeSingle();

  if (!property) {
    return { title: 'Property Not Found | Jaipur PrimeEstate' };
  }

  const title = `${property.name} — ${property.location || 'Jaipur'} | Jaipur PrimeEstate`;
  const summaryParts = [
    property.tag,
    property.plot_size,
    property.price,
    property.description,
  ].filter(Boolean);
  const description =
    summaryParts.join(' · ').slice(0, 158) ||
    `Verified residential plot listing in ${property.location || 'Jaipur'} by Jaipur PrimeEstate.`;
  const canonicalUrl = `${SITE_URL}/property/${slug}`;

  return {
    title,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: 'Jaipur PrimeEstate',
      type: 'website',
      images: property.image_url
        ? [{ url: property.image_url, alt: property.name }]
        : undefined,
    },
  };
}

async function PropertyDetails({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: property } = await supabase
    .from('properties')
    .select('*')
    .eq('slug', slug)
    .single();

  if (!property) notFound();

  const extraImages = Array.isArray(property.images)
    ? property.images.filter((url: unknown): url is string => typeof url === 'string' && url.length > 0)
    : [];

  const allImages = [
    ...(typeof property.image_url === 'string' && property.image_url.length > 0
      ? [property.image_url]
      : []),
    ...extraImages,
  ];

  const listingJsonLd = {
    '@context': 'ht' + 'tps://schema.org',
    '@type': 'RealEstateListing',
    name: property.name,
    url: `${SITE_URL}/property/${property.slug}`,
    description:
      property.description ||
      `${property.tag || 'JDA & RERA approved'} plot in ${property.location || 'Jaipur'}.`,
    datePosted: property.created_at || undefined,
    image: allImages.length > 0 ? allImages : undefined,
    provider: {
      '@type': 'RealEstateAgent',
      name: 'Jaipur PrimeEstate',
      telephone: '+91-7054133390',
      url: SITE_URL,
    },
  };

  const waMessage = encodeURIComponent(
    `Hi Jaipur PrimeEstate, I am interested in "${property.name}" (${property.location || 'Jaipur'}). Please share approved layout details and site visit timings.`
  );

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toSafeJsonLd(listingJsonLd) }}
      />

      <TrackEvent eventType="property_view" path={`/property/${property.slug}`} propertySlug={property.slug} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/#properties"
          className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-[#8C6812] transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to All Listings
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          <CompareButton slug={property.slug} />
          <Link
            href={`/property/${property.slug}/brochure`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-stone-300 text-xs font-semibold text-slate-800 hover:border-[#D4AF37]/70 hover:text-[#8C6812] transition"
          >
            <FileDown className="w-3.5 h-3.5 text-[#9A7418]" />
            PDF Brochure
          </Link>
        </div>
      </div>

      {/* Hero Visual (dark scrim preserved for legible overlay headline) */}
      <div className="relative rounded-3xl overflow-hidden border border-stone-200 bg-white">
        <img
          src={property.image_url || FALLBACK_PLOT_IMG}
          alt={property.name}
          className="w-full h-72 sm:h-[420px] object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07090D] via-[#07090D]/25 to-transparent" />
        <div className="absolute bottom-0 inset-x-0 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            {property.tag && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#07090D]/80 border border-[#D4AF37]/50 px-3 py-1 text-xs font-medium text-[#E5C76B]">
                <ShieldCheck className="w-3.5 h-3.5" />
                {property.tag}
              </span>
            )}
            <span className="rounded-full bg-emerald-500/20 border border-emerald-400/30 px-3 py-1 text-xs font-semibold text-emerald-300">
              {property.status || 'Available'}
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold text-white tracking-tight">
            {property.name}
          </h1>
          <p className="inline-flex items-center gap-1.5 text-sm text-slate-300 mt-2">
            <MapPin className="w-4 h-4 text-[#D4AF37]" />
            {property.location || 'Jaipur'}
          </p>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-8">
          {/* Structured Specs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl border border-stone-200 bg-white p-4">
              <p className="text-[11px] uppercase tracking-wider text-slate-500">Price</p>
              <p className="text-base font-semibold text-[#8C6812] mt-1">
                {property.price || 'On Request'}
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-4">
              <p className="text-[11px] uppercase tracking-wider text-slate-500">Plot Size</p>
              <p className="text-base font-semibold text-slate-900 mt-1">
                {property.plot_size || 'Flexible'}
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-4">
              <p className="text-[11px] uppercase tracking-wider text-slate-500">Road Width</p>
              <p className="text-base font-semibold text-slate-900 mt-1">
                {property.road_width || 'Standard'}
              </p>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-4">
              <p className="text-[11px] uppercase tracking-wider text-slate-500">Possession</p>
              <p className="text-base font-semibold text-slate-900 mt-1">
                {property.possession || 'Immediate'}
              </p>
            </div>
          </div>

          {/* Overview */}
          <div className="rounded-2xl border border-stone-200 bg-white p-6 space-y-3">
            <h2 className="text-xl font-semibold text-slate-900">Project Overview</h2>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {property.description ||
                'Contact Jaipur PrimeEstate for complete layout details and site visit scheduling.'}
            </p>
            {property.map_url && (
              <div className="pt-2">
                <a
                  href={property.map_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C6812] hover:underline"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  Open Location on Google Maps
                </a>
              </div>
            )}
          </div>

          {/* Gallery & AI 3D Home Renders */}
          {extraImages.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold text-slate-900">Site Photos &amp; 3D Concepts</h2>
                <span className="text-[11px] text-slate-500">
                  Architectural renders are illustrative concepts
                </span>
              </div>
              <div className="grid sm:grid-cols-2 gap-3.5">
                {extraImages.map((imgUrl: string, idx: number) => (
                  <a
                    key={idx}
                    href={imgUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="group overflow-hidden rounded-2xl border border-stone-200 bg-white"
                  >
                    <img
                      src={imgUrl}
                      alt={`${property.name} concept view ${idx + 1}`}
                      className="w-full h-52 object-cover group-hover:scale-105 transition duration-500"
                    />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Amenities */}
          {Array.isArray(property.amenities) && property.amenities.length > 0 && (
            <div className="rounded-2xl border border-stone-200 bg-white p-6 space-y-4">
              <h2 className="text-lg font-semibold text-slate-900">Township Amenities</h2>
              <div className="flex flex-wrap gap-2">
                {property.amenities.map((amenity: string, idx: number) => (
                  <span
                    key={idx}
                    className="text-xs px-3 py-1.5 rounded-full bg-[#F4F0E8] border border-stone-200 text-slate-800"
                  >
                    {amenity}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* AI Plot-to-Home & Buyer Verification */}
          <PlotVisionPanel
            property={{
              name: property.name,
              plot_size: property.plot_size,
              road_width: property.road_width,
              location: property.location,
              type: property.type,
              rera_number: property.rera_number,
            }}
          />
        </div>

        {/* Sticky Steady Lead Capture Column */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
          <LeadCaptureForm
            defaultInterest={property.name}
            source={`property:${property.slug}`}
            title="Enquire About This Plot"
          />

          <div className="rounded-2xl border border-stone-200 bg-white p-4 space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={`${WA_ORIGIN}/917054133390?text=${waMessage}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-semibold hover:bg-emerald-100 transition"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                WhatsApp
              </a>
              <a
                href="tel:+917054133390"
                className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-stone-300 text-slate-900 text-xs font-semibold hover:border-[#D4AF37]/60 transition"
              >
                <Phone className="w-3.5 h-3.5" />
                Call Now
              </a>
            </div>
            <Link
              href={`/property/${property.slug}/brochure`}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#F4F0E8] border border-stone-200 text-slate-800 text-xs font-semibold hover:border-[#D4AF37]/60 hover:text-[#8C6812] transition"
            >
              <FileDown className="w-3.5 h-3.5 text-[#9A7418]" />
              Download Printable Brochure (PDF)
            </Link>
          </div>
        </aside>
      </div>
      <RelatedPlots currentSlug={property.slug} location={property.location} name={property.name} />
    </main>
  );
}

function PropertyFallback() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
      <div className="h-96 rounded-3xl border border-stone-200 bg-white animate-pulse" />
    </div>
  );
}

export default function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="min-h-screen bg-[#FAF8F4] text-slate-900">
      <Navbar />
      <Suspense fallback={<PropertyFallback />}>
        <PropertyDetails params={params} />
      </Suspense>
      <CompareTray />
    </div>
  );
}