import { Suspense } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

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

  const waMessage = encodeURIComponent(
    `Hi Jaipur PrimeEstate, I am interested in "${property.name}" (${property.location}). Please share full details and site visit timings.`
  );

  return (
    <>
      <header className="bg-[#1A1208] text-white py-4 px-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-xl font-serif text-[#C9A84C]">
            ← Jaipur PrimeEstate
          </Link>
          <a
            href={`https://wa.me/917054133390?text=${waMessage}`}
            target="_blank"
            rel="noreferrer"
            className="bg-[#25D366] text-white text-sm px-4 py-2 rounded font-semibold"
          >
            WhatsApp for Site Visit
          </a>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-10">
        <div className="bg-white border border-[#e8dfc8] rounded overflow-hidden shadow-sm">
          <img
            src={property.image_url || 'https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=1200&q=80'}
            alt={property.name}
            className="w-full h-80 md:h-[420px] object-cover"
          />

          <div className="p-6 md:p-8">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {property.tag && (
                <span className="bg-[#F0E8D6] text-[#A07830] text-xs font-bold px-3 py-1 rounded">
                  {property.tag}
                </span>
              )}
              <span className="bg-[#eafaf1] text-[#1e8449] text-xs font-bold px-3 py-1 rounded">
                {property.status || 'Available'}
              </span>
            </div>

            <h1 className="text-3xl md:text-4xl font-serif text-[#1A1208]">{property.name}</h1>
            <p className="text-[#7A6A50] mt-2 text-base">{property.location}</p>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 my-6 p-4 bg-[#FAF6EE] rounded border border-[#e8dfc8]">
              <div>
                <p className="text-xs uppercase text-[#7A6A50]">Price</p>
                <p className="font-bold text-[#1A1208] mt-1">{property.price || 'On Request'}</p>
              </div>
              <div>
                <p className="text-xs uppercase text-[#7A6A50]">Plot Size</p>
                <p className="font-bold text-[#1A1208] mt-1">{property.plot_size || '—'}</p>
              </div>
              <div>
                <p className="text-xs uppercase text-[#7A6A50]">Possession</p>
                <p className="font-bold text-[#1A1208] mt-1">{property.possession || 'Immediate'}</p>
              </div>
              <div>
                <p className="text-xs uppercase text-[#7A6A50]">RERA / Type</p>
                <p className="font-bold text-[#1A1208] mt-1">{property.rera_number || property.type}</p>
              </div>
            </div>

            <h2 className="text-xl font-serif text-[#1A1208] mb-2">Overview</h2>
            <p className="text-[#3A2E1E] leading-relaxed whitespace-pre-line">
              {property.description}
            </p>

            {Array.isArray(property.amenities) && property.amenities.length > 0 && (
              <div className="mt-8">
                <h2 className="text-xl font-serif text-[#1A1208] mb-3">Amenities</h2>
                <div className="flex flex-wrap gap-2">
                  {property.amenities.map((a: string, i: number) => (
                    <span
                      key={i}
                      className="text-sm bg-[#FAF6EE] border border-[#e8dfc8] px-3 py-1.5 rounded"
                    >
                      ✓ {a}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8 pt-6 border-t border-[#e8dfc8] flex flex-wrap gap-3">
              <a
                href={`https://wa.me/917054133390?text=${waMessage}`}
                target="_blank"
                rel="noreferrer"
                className="bg-[#25D366] text-white px-6 py-3 rounded font-semibold hover:brightness-95 transition"
              >
                💬 Enquire on WhatsApp
              </a>
              <a
                href="tel:+917054133390"
                className="bg-[#C9A84C] text-[#1A1208] px-6 py-3 rounded font-semibold hover:bg-[#A07830] hover:text-white transition"
              >
                📞 Call +91 7054133390
              </a>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

function PropertyFallback() {
  return (
    <>
      <header className="bg-[#1A1208] text-white py-4 px-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-xl font-serif text-[#C9A84C]">
            ← Jaipur PrimeEstate
          </Link>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4 py-16 text-center text-sm text-[#7A6A50]">
        Loading property details...
      </main>
    </>
  );
}

export default function PropertyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="min-h-screen bg-[#FAF6EE] text-[#3A2E1E]">
      <Suspense fallback={<PropertyFallback />}>
        <PropertyDetails params={params} />
      </Suspense>
    </div>
  );
}
