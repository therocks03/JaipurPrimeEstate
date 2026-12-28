import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, MapPin, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import Navbar from '@/components/Navbar';
import LeadCaptureForm from '@/components/LeadCaptureForm';
import PlotVisionPanel from '@/components/PlotVisionPanel';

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

  const waMessage = encodeURIComponent(
    `Hi Jaipur PrimeEstate, I am interested in "${property.name}" (${property.location || 'Jaipur'}). Please share approved layout details and site visit timings.`
  );

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <Link className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-[#E5C76B] transition" href="/#properties">
        <ArrowLeft className="w-3.5 h-3.5"/>
        Back to All Listings
      </Link>

      {/* Hero Visual */}
      <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-[#0D1117]">
        <img
          src={
            property.image_url ||
            'https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=1400&q=80'
          }
          alt={property.name}
          className="w-full h-72 sm:h-[420px] object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07090D] via-[#07090D]/25 to-transparent" />
        <div className="absolute bottom-0 inset-x-0 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            {property.tag && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#07090D]/80 border border-[#D4AF37]/50 px-3 py-1 text-xs font-medium text-[#E5C76B]">
                <ShieldCheck className="w-3.5 h-3.5"/>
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
            <MapPin className="w-4 h-4 text-[#D4AF37]"/>
            {property.location || 'Jaipur'}
          </p>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-8">
          {/* Structured Specs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-[11px] uppercase tracking-wider text-slate-500">Price</p>
              <p className="text-base font-semibold text-[#E5C76B] mt-1">
                {property.price || 'On Request'}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-[11px] uppercase tracking-wider text-slate-500">Plot Size</p>
              <p className="text-base font-semibold text-white mt-1">
                {property.plot_size || 'Flexible'}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-[11px] uppercase tracking-wider text-slate-500">Road Width</p>
              <p className="text-base font-semibold text-white mt-1">
                {property.road_width || 'Standard'}
              </p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-[11px] uppercase tracking-wider text-slate-500">Possession</p>
              <p className="text-base font-semibold text-white mt-1">
                {property.possession || 'Immediate'}
              </p>
            </div>
          </div>

          {/* Overview */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 space-y-3">
            <h2 className="text-xl font-semibold text-white">Project Overview</h2>
            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
              {property.description || 'Contact Jaipur PrimeEstate for complete layout details and site visit scheduling.'}
            </p>
            {property.map_url && (
              <div className="pt-2">
                <a
                  href={property.map_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E5C76B] hover:underline"
                >
                  <MapPin className="w-3.5 h-3.5"/>
                  Open Location on Google Maps
                </a>
              </div>
            )}
          </div>

          {/* Extra Gallery */}
          {extraImages.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {extraImages.map((imgUrl: string, idx: number) => (
                <img
                  key={idx}
                  src={imgUrl}
                  alt={`${property.name} photo ${idx + 1}`}
                  className="w-full h-36 object-cover rounded-xl border border-white/10"
                />
              ))}
            </div>
          )}

          {/* Amenities */}
          {Array.isArray(property.amenities) && property.amenities.length > 0 && (
            <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6 space-y-4">
              <h2 className="text-lg font-semibold text-white">Township Amenities</h2>
              <div className="flex flex-wrap gap-2">
                {property.amenities.map((amenity: string, idx: number) => (
                  <span
                    key={idx}
                    className="text-xs px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-slate-200"
                  >
                    {amenity}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* AI Plot-to-Home & Buyer Verification */}
          <PlotVisionPanel property={{ name: property.name, plot_size: property.plot_size, road_width: property.road_width, location: property.location, type: property.type, rera_number: property.rera_number }} />
        </div>

        {/* Sticky Steady Lead Capture Column */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
          <LeadCaptureForm defaultInterest={property.name} source={`property:${property.slug}`} title="Enquire About This Plot"/>

          <div className="rounded-2xl border border-white/10 bg-[#0D1117] p-4 grid grid-cols-2 gap-2.5">
            <a
              href={`https://wa.me/917054133390?text=${waMessage}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-semibold hover:bg-emerald-500/25 transition"
            >
              <MessageCircle className="w-3.5 h-3.5"/>
              WhatsApp
            </a>
            <a
              href="tel:+917054133390"
              className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-white/[0.05] border border-white/15 text-white text-xs font-semibold hover:border-[#D4AF37]/50 transition"
            >
              <Phone className="w-3.5 h-3.5"/>
              Call Now
            </a>
          </div>
        </aside>
      </div>
    </main>
  );
}

function PropertyFallback() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
      <div className="h-96 rounded-3xl border border-white/10 bg-white/[0.02] animate-pulse" />
    </div>
  );
}

export default function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="min-h-screen bg-[#07090D] text-slate-100">
      <Navbar/>
      <Suspense fallback={<PropertyFallback/>}>
        <PropertyDetails params={params}/>
      </Suspense>
    </div>
  );
}