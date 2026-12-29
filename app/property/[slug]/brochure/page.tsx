import TrackEvent from '@/components/TrackEvent';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { CheckCircle2, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { SITE_URL, createPublicSupabase } from '@/lib/seo';
import BrochureActions from '@/components/BrochureActions';

const FALLBACK_PLOT_IMG =
  'ht' + 'tps://images.unsplash.com/photo-1582407947304-fd86f028f716?w=1400&q=80';

const VERIFICATION_CHECKS = [
  'Inspect the JDA-approved layout map and verify plot dimensions & road width.',
  'Confirm JDA patta / 90A–90B land conversion papers and clear title chain.',
  'Cross-check promoter and registration ID on the official RERA Rajasthan portal where applicable.',
  'Review encumbrance history and confirm all charges (PLC, corner, development, registry) in writing.',
  'Complete a daytime site visit to inspect approach roads, drainage, electricity, and plot demarcation.',
];

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = createPublicSupabase();
  if (!supabase) {
    return {
      title: 'Property Brochure | Jaipur PrimeEstate',
      robots: { index: false, follow: true },
    };
  }

  const { data: property } = await supabase
    .from('properties')
    .select('name, location')
    .eq('slug', slug)
    .maybeSingle();

  return {
    title: property
      ? `${property.name} — Printable Brochure | Jaipur PrimeEstate`
      : 'Property Brochure | Jaipur PrimeEstate',
    alternates: { canonical: `${SITE_URL}/property/${slug}` },
    robots: { index: false, follow: true },
  };
}

async function BrochureSheet({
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
    ? property.images
        .filter((u: unknown): u is string => typeof u === 'string' && u.length > 0)
        .slice(0, 2)
    : [];

  const amenities = Array.isArray(property.amenities)
    ? property.amenities.filter((a: unknown): a is string => typeof a === 'string' && a.length > 0)
    : [];

  const specs = [
    { label: 'Price', value: property.price || 'On Request' },
    { label: 'Plot Size', value: property.plot_size || 'Flexible' },
    { label: 'Road Width', value: property.road_width || 'Standard' },
    { label: 'Possession', value: property.possession || 'Immediate' },
    { label: 'Property Type', value: property.type || 'Residential Plot' },
    { label: 'Approval / Tag', value: property.tag || 'Verify on visit' },
    { label: 'RERA Number', value: property.rera_number || 'Share on request' },
    { label: 'Status', value: property.status || 'Available' },
  ];

  return (
    <>
      <style>{'@page { size: A4 portrait; margin: 10mm; } @media print { body { background: #ffffff !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; } }'}</style>

      <TrackEvent eventType="brochure_view" path={`/property/${property.slug}/brochure`} propertySlug={property.slug} />
      <BrochureActions
        slug={property.slug}
        name={property.name}
        location={property.location}
        price={property.price}
        plotSize={property.plot_size}
        tag={property.tag}
      />

      <main className="max-w-4xl mx-auto px-4 pb-14 print:px-0 print:pb-0 print:max-w-none">
        <article className="bg-white border border-stone-200 rounded-2xl shadow-sm p-6 sm:p-10 space-y-7 print:border-0 print:shadow-none print:rounded-none print:p-2">
          {/* Brand Letterhead */}
          <header className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b-2 border-[#D4AF37]">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#E5C76B] to-[#9E7B23] text-[#07090D] font-bold text-sm flex items-center justify-center shrink-0">
                JP
              </span>
              <div>
                <p className="text-lg font-semibold text-slate-900 leading-tight">
                  Jaipur PrimeEstate
                </p>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#8C6812] font-semibold">
                  Verified Plots · Jaipur, Rajasthan
                </p>
              </div>
            </div>

            <div className="text-left sm:text-right text-xs text-slate-700 space-y-0.5">
              <p className="font-semibold text-slate-900">Mr. Kedar Kholiya</p>
              <p className="inline-flex items-center gap-1 sm:justify-end">
                <Phone className="w-3 h-3 text-[#9A7418]" />
                +91 7054133390
              </p>
              <p className="text-slate-500">www.jaipurprimeestate.com</p>
            </div>
          </header>

          {/* Title & Cover Image */}
          <section className="space-y-4 break-inside-avoid">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                {property.tag && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/50 text-[11px] font-semibold text-[#8C6812]">
                    <ShieldCheck className="w-3 h-3" />
                    {property.tag}
                  </span>
                )}
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-300 text-[11px] font-semibold text-emerald-800">
                  {property.status || 'Available'}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
                {property.name}
              </h1>
              <p className="inline-flex items-center gap-1.5 text-sm text-slate-600">
                <MapPin className="w-4 h-4 text-[#9A7418]" />
                {property.location || 'Jaipur, Rajasthan'}
              </p>
            </div>

            <img
              src={property.image_url || FALLBACK_PLOT_IMG}
              alt={property.name}
              className="w-full h-64 sm:h-80 object-cover rounded-xl border border-stone-200"
            />
          </section>

          {/* Structured Spec Grid */}
          <section className="grid grid-cols-2 sm:grid-cols-4 gap-3 break-inside-avoid">
            {specs.map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-stone-200 bg-[#FAF8F4] p-3.5"
              >
                <p className="text-[10px] uppercase tracking-wider text-slate-500 font-semibold">
                  {item.label}
                </p>
                <p
                  className={`text-sm font-semibold mt-1 break-words ${
                    item.label === 'Price' ? 'text-[#8C6812]' : 'text-slate-900'
                  }`}
                >
                  {item.value}
                </p>
              </div>
            ))}
          </section>

          {/* Project Overview */}
          <section className="space-y-2 break-inside-avoid">
            <h2 className="text-base font-semibold text-slate-900">Project Overview</h2>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {property.description ||
                'Contact Jaipur PrimeEstate directly for approved layout drawings, current plot inventory, and guided site visit timings.'}
            </p>
          </section>

          {/* Township Amenities */}
          {amenities.length > 0 && (
            <section className="space-y-2.5 break-inside-avoid">
              <h2 className="text-base font-semibold text-slate-900">Township Amenities</h2>
              <div className="flex flex-wrap gap-2">
                {amenities.map((amenity: string, idx: number) => (
                  <span
                    key={idx}
                    className="text-xs px-3 py-1 rounded-full bg-[#F4F0E8] border border-stone-200 text-slate-800"
                  >
                    {amenity}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Extra Site Views / 3D Elevation Concepts */}
          {extraImages.length > 0 && (
            <section className="space-y-2.5 break-inside-avoid">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-slate-900">
                  Site Photos &amp; Concept Views
                </h2>
                <span className="text-[11px] text-slate-500">
                  Architectural renders are illustrative concepts
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {extraImages.map((imgUrl: string, idx: number) => (
                  <img
                    key={idx}
                    src={imgUrl}
                    alt={`${property.name} view ${idx + 1}`}
                    className="w-full h-44 object-cover rounded-xl border border-stone-200"
                  />
                ))}
              </div>
            </section>
          )}

          {/* Buyer Document Verification Checklist */}
          <section className="rounded-xl border border-stone-200 bg-[#FAF8F4] p-5 space-y-3 break-inside-avoid">
            <h2 className="text-sm font-semibold text-slate-900">
              Buyer Verification Checklist Before Booking
            </h2>
            <ul className="space-y-2">
              {VERIFICATION_CHECKS.map((check, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-slate-700 leading-relaxed">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#9A7418] shrink-0 mt-0.5" />
                  <span>{check}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Footer / Site Visit CTA */}
          <footer className="pt-5 border-t border-stone-200 flex flex-wrap items-center justify-between gap-4 text-xs break-inside-avoid">
            <div className="space-y-0.5">
              <p className="font-semibold text-slate-900">
                Schedule a Guided Site Visit: Call / WhatsApp +91 7054133390
              </p>
              <p className="text-slate-600">
                Online Blueprint: {SITE_URL}/property/{property.slug}
              </p>
            </div>
            <p className="text-[10px] text-slate-500 max-w-xs sm:text-right leading-relaxed">
              Rates, plot availability, stamp duty, and layout specifications are subject to
              verification at the time of booking and registry.
            </p>
          </footer>
        </article>
      </main>
    </>
  );
}

export default function PropertyBrochurePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="min-h-screen bg-[#FAF8F4] text-slate-900 print:bg-white">
      <Suspense
        fallback={
          <div className="max-w-4xl mx-auto px-4 py-20 text-sm text-slate-600">
            Preparing printable brochure...
          </div>
        }
      >
        <BrochureSheet params={params} />
      </Suspense>
    </div>
  );
}