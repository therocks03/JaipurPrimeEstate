import { Suspense } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

async function LivePropertiesAndNews() {
  const supabase = await createClient();

  const [{ data: properties }, { data: blogs }] = await Promise.all([
    supabase
      .from('properties')
      .select('*')
      .neq('status', 'Sold')
      .order('created_at', { ascending: false }),
    supabase
      .from('blogs')
      .select('*')
      .eq('status', 'published')
      .order('created_at', { ascending: false })
      .limit(3),
  ]);

  return (
    <>
      {/* Properties Grid */}
      <section id="properties" className="max-w-6xl mx-auto px-4 py-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#A07830] font-semibold">Live Inventory</p>
            <h2 className="text-3xl font-serif text-[#1A1208] mt-1">Featured Properties</h2>
          </div>
          <span className="text-sm text-[#7A6A50]">{properties?.length || 0} Available</span>
        </div>

        {!properties || properties.length === 0 ? (
          <div className="bg-white border border-[#e8dfc8] rounded p-10 text-center text-[#7A6A50]">
            No properties listed yet. Add your first listing from <Link href="/admin" className="underline text-[#A07830]">/admin</Link>.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((p) => (
              <Link
                key={p.id}
                href={`/property/${p.slug}`}
                className="group bg-white border border-[#e8dfc8] rounded overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
              >
                <div className="relative h-52 bg-[#F0E8D6] overflow-hidden">
                  <img
                    src={p.image_url || 'https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=800&q=80'}
                    alt={p.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  {p.tag && (
                    <span className="absolute top-3 left-3 bg-[#1A1208]/85 text-[#C9A84C] text-xs font-semibold px-2.5 py-1 rounded">
                      {p.tag}
                    </span>
                  )}
                </div>
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="text-lg font-semibold text-[#1A1208] group-hover:text-[#A07830] transition">
                    {p.name}
                  </h3>
                  <p className="text-sm text-[#7A6A50] mt-1">{p.location}</p>
                  <div className="mt-4 pt-4 border-t border-[#F0E8D6] flex items-center justify-between text-sm">
                    <span className="font-bold text-[#1A1208]">{p.price || 'Price on Request'}</span>
                    <span className="text-xs text-[#7A6A50]">{p.plot_size || p.type}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Latest News & Blogs */}
      <section id="news" className="bg-[#F0E8D6]/60 py-16 px-4 border-t border-[#e8dfc8]">
        <div className="max-w-6xl mx-auto">
          <p className="text-xs uppercase tracking-widest text-[#A07830] font-semibold">Market Updates</p>
          <h2 className="text-3xl font-serif text-[#1A1208] mt-1 mb-8">Jaipur Real Estate News &amp; Guides</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {(blogs || []).map((b) => (
              <article key={b.id} className="bg-white border border-[#e8dfc8] rounded p-5 flex flex-col">
                <span className="text-xs font-semibold text-[#A07830] uppercase">{b.category}</span>
                <h3 className="text-lg font-semibold text-[#1A1208] mt-2">{b.title}</h3>
                <p className="text-sm text-[#7A6A50] mt-2 flex-1 line-clamp-3">{b.excerpt}</p>
                <div className="mt-4 pt-3 border-t border-[#F0E8D6] text-xs text-[#7A6A50] flex justify-between">
                  <span>{b.author}</span>
                  <span>{b.date_label || b.read_time}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function ListingsFallback() {
  return (
    <section id="properties" className="max-w-6xl mx-auto px-4 py-16 text-center text-sm text-[#7A6A50]">
      Loading live listings...
    </section>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#FAF6EE] text-[#3A2E1E]">
      {/* Header */}
      <header className="bg-[#1A1208] text-white sticky top-0 z-50 border-b border-[#C9A84C]/30">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-2xl font-serif text-[#C9A84C] tracking-wide">
            Jaipur PrimeEstate
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <a href="#properties" className="hover:text-[#C9A84C] transition">Properties</a>
            <a href="#news" className="hover:text-[#C9A84C] transition">News &amp; Guides</a>
            <Link href="/admin" className="text-xs px-3 py-1.5 border border-[#C9A84C]/50 rounded text-[#C9A84C] hover:bg-[#C9A84C] hover:text-[#1A1208] transition">
              Admin
            </Link>
            <a
              href="https://wa.me/917054133390?text=Hi%20Jaipur%20PrimeEstate%2C%20I%20am%20interested%20in%20JDA%20approved%20plots."
              target="_blank"
              rel="noreferrer"
              className="bg-[#25D366] text-white px-4 py-2 rounded font-semibold hover:brightness-95 transition"
            >
              WhatsApp Us
            </a>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-[#1A1208] text-white py-20 px-4 border-b-4 border-[#C9A84C]">
        <div className="max-w-4xl mx-auto text-center">
          <span className="inline-block text-xs uppercase tracking-[0.2em] text-[#C9A84C] mb-3 font-semibold">
            JDA &amp; RERA Approved Properties in Jaipur
          </span>
          <h1 className="text-4xl md:text-5xl font-serif font-semibold mb-5 leading-tight">
            Verified Residential &amp; Township Plots Across Jaipur
          </h1>
          <p className="text-[#D8CCB8] max-w-2xl mx-auto mb-8 text-base">
            Transparent documentation, prime highway corridors, and direct site visits with Mr. Kedar Kholiya.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a
              href="#properties"
              className="bg-[#C9A84C] text-[#1A1208] px-6 py-3 rounded font-semibold hover:bg-[#A07830] hover:text-white transition"
            >
              Explore Live Listings
            </a>
            <a
              href="https://wa.me/917054133390"
              target="_blank"
              rel="noreferrer"
              className="border border-white/30 px-6 py-3 rounded font-semibold hover:bg-white/10 transition"
            >
              Book a Site Visit
            </a>
          </div>
        </div>
      </section>

      <Suspense fallback={<ListingsFallback />}>
        <LivePropertiesAndNews />
      </Suspense>

      {/* Footer */}
      <footer className="bg-[#1A1208] text-[#D8CCB8] py-10 px-4 text-center text-sm">
        <p className="text-[#C9A84C] font-serif text-xl mb-2">Jaipur PrimeEstate</p>
        <p>JDA &amp; RERA Approved Plots in Jaipur · Call / WhatsApp: +91 7054133390</p>
      </footer>
    </div>
  );
}
