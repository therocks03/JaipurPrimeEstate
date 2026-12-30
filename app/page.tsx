import SmartImage from '@/components/SmartImage';
import CorridorStrip from '@/components/CorridorStrip';
import { Suspense } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Compass,
  Layers,
  Phone,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import Navbar from '@/components/Navbar';
import SmartPropertySearch from '@/components/SmartPropertySearch';
import FinancialAndStampCalculator from '@/components/FinancialAndStampCalculator';
import AiAdvisorLazy from '@/components/AiAdvisorLazy';
import LeadCaptureForm from '@/components/LeadCaptureForm';

const CORRIDORS = [
  {
    name: 'Tonk Road Belt',
    focus: 'Airport connectivity, established townships & steady residential growth.',
  },
  {
    name: 'Ajmer Road & SEZ',
    focus: 'High commercial momentum anchored by Mahindra SEZ & highway access.',
  },
  {
    name: 'Jaipur Ring Road',
    focus: 'Strategic perimeter corridor linking major highways for long-term investors.',
  },
  {
    name: 'Kota & Bhilwara Corridors',
    focus: 'Accessible entry pricing for plotted investments & plotted community layouts.',
  },
];

async function LiveDataSections() {
  const supabase = await createClient();

  const [{ data: properties }, { data: blogs }] = await Promise.all([
    supabase
      .from('properties')
      .select('id, slug, name, type, price, plot_size, location, tag, road_width, possession, image_url')
      .neq('status', 'Sold')
      .order('created_at', { ascending: false }),
    supabase
      .from('blogs')
      .select('id, slug, title, category, author, read_time, date_label, img, excerpt')
      .eq('status', 'published')
      .order('created_at', { ascending: false })
      .limit(3),
  ]);

  const safeProperties = properties || [];
  const safeBlogs = blogs || [];

  return (
    <>
      <SmartPropertySearch initialProperties={safeProperties}/>

      {/* Growth Corridors Overview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-t border-stone-200">
        <div className="mb-8">
          <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-[#9A7418] font-semibold">
            <Compass className="w-3.5 h-3.5"/>
            Jaipur Land Intelligence
          </p>
          <h2 className="text-3xl font-semibold tracking-tight text-slate-900 mt-2">
            High-Intent Growth Corridors
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CORRIDORS.map((c) => (
            <div
              key={c.name}
              className="rounded-2xl border border-stone-200 bg-[#F7F4EE] p-5 hover:border-[#D4AF37]/40 transition"
            >
              <Layers className="w-5 h-5 text-[#9A7418] mb-3"/>
              <h3 className="text-sm font-semibold text-slate-900">{c.name}</h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{c.focus}</p>
            </div>
          ))}
        </div>
      </section>

      <FinancialAndStampCalculator/>

      <AiAdvisorLazy properties={safeProperties.map((p) => ({
          id: p.id,
          slug: p.slug,
          name: p.name,
          location: p.location,
          price: p.price,
        }))}
      />

      {/* Live Market Insights / Blogs */}
      <section id="insights" className="max-w-7xl mx-auto px-4 sm:px-6 py-20 border-t border-stone-200">
        <div className="mb-8">
          <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-[#9A7418] font-semibold">
            <BookOpen className="w-3.5 h-3.5"/>
            Market Intelligence
          </p>
          <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 mt-2">
            Jaipur Real Estate News &amp; Guides
          </h2>
        </div>

        {safeBlogs.length === 0 ? (
          <div className="rounded-2xl border border-stone-200 bg-[#F7F4EE] p-10 text-center text-sm text-slate-600">
            No published insights yet. Draft your first article with AI inside{' '}
            <Link className="text-[#8C6812] underline" href="/admin">
              /admin
            </Link>
            .
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            {safeBlogs.map((b) => (
              <Link className="group rounded-2xl border border-stone-200 bg-white overflow-hidden hover:border-[#D4AF37]/40 transition flex flex-col" href={`/blog/${b.slug}`} key={b.id}>
                {b.img && (
                  <div className="relative h-44 overflow-hidden bg-[#131922]">
                    <SmartImage
                      src={b.img}
                      alt={b.title}
                      className="group-hover:scale-105 transition duration-500"
                    />
                  </div>
                )}
                <div className="p-5 flex-1 flex flex-col">
                  <span className="text-[10px] uppercase tracking-widest font-semibold text-[#9A7418]">
                    {b.category || 'Market Guide'}
                  </span>
                  <h3 className="text-base font-semibold text-slate-900 group-hover:text-[#8C6812] transition mt-2">
                    {b.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-2 line-clamp-3 leading-relaxed flex-1">
                    {b.excerpt}
                  </p>
                  <div className="mt-4 pt-3 border-t border-stone-200 flex items-center justify-between text-[11px] text-slate-500">
                    <span>{b.date_label || b.read_time || 'Guide'}</span>
                    <span className="inline-flex items-center gap-1 text-[#8C6812]">
                      Read <ArrowRight className="w-3 h-3"/>
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </>
  );
}

function LiveSectionFallback() {
  return (
    <section id="properties" className="max-w-7xl mx-auto px-4 sm:px-6 py-20">
      <div className="grid md:grid-cols-3 gap-6">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-80 rounded-2xl border border-stone-200 bg-[#F7F4EE] animate-pulse" />
        ))}
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#FAF8F4] text-slate-900">
      <Navbar/>

      {/* Futuristic Obsidian Architectural Hero */}
      <section
        className="relative overflow-hidden border-b border-stone-200"
        style={{
          backgroundImage:
            'radial-gradient(circle at 70% 20%, rgba(212,175,55,0.16), transparent 42%), radial-gradient(circle at 18% 70%, rgba(56,189,248,0.10), transparent 40%), linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 100% 100%, 48px 48px, 48px 48px',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.2em] font-semibold text-[#8C6812]">
              <Sparkles className="w-3.5 h-3.5"/>
              AI-Powered Real Estate · Jaipur
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.08] text-slate-900">
              Precision-Verified{' '}
              <span className="bg-gradient-to-r from-[#F5E199] via-[#D4AF37] to-[#B68D24] bg-clip-text text-transparent">
                JDA &amp; RERA Plots
              </span>{' '}
              Across Jaipur.
            </h1>

            <p className="text-base sm:text-lg text-slate-700 max-w-2xl leading-relaxed">
              Search live township inventory in English or Hinglish, model registry day cash in seconds,
              visualize home designs for empty land, and book direct site visits with Mr. Kedar Kholiya.
            </p>

            <div className="flex flex-wrap gap-3.5 pt-2">
              <a
                href="#properties"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-[#E5C76B] to-[#C49B2A] text-[#07090D] font-semibold text-sm hover:brightness-110 transition shadow-lg shadow-[#D4AF37]/15"
              >
                Explore Live Plots <ArrowRight className="w-4 h-4"/>
              </a>
              <a
                href="#advisor"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-stone-300 bg-[#F1EDE4] text-slate-900 font-semibold text-sm hover:border-[#D4AF37]/50 hover:text-[#8C6812] transition"
              >
                Ask AI Advisor
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-3xl border border-stone-300 bg-white/80 backdrop-blur-xl p-6 space-y-5 shadow-2xl shadow-stone-300/60">
              <div className="flex items-center justify-between border-b border-stone-200 pb-4">
                <span className="text-xs uppercase tracking-[0.2em] text-slate-600">Platform Stack</span>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live Inventory
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-[#F4F0E8] border border-stone-200 p-4">
                  <ShieldCheck className="w-5 h-5 text-emerald-700 mb-2"/>
                  <p className="text-sm font-semibold text-slate-900">Document First</p>
                  <p className="text-[11px] text-slate-600 mt-1">JDA patta &amp; RERA verification workflows</p>
                </div>
                <div className="rounded-2xl bg-[#F4F0E8] border border-stone-200 p-4">
                  <Sparkles className="w-5 h-5 text-[#9A7418] mb-2"/>
                  <p className="text-sm font-semibold text-slate-900">AI Discovery</p>
                  <p className="text-[11px] text-slate-600 mt-1">English &amp; Hinglish plot matching</p>
                </div>
                <div className="rounded-2xl bg-[#F4F0E8] border border-stone-200 p-4">
                  <Compass className="w-5 h-5 text-sky-700 mb-2"/>
                  <p className="text-sm font-semibold text-slate-900">Plot-to-Home</p>
                  <p className="text-[11px] text-slate-600 mt-1">3 tailored build concepts per listing</p>
                </div>
                <div className="rounded-2xl bg-[#F4F0E8] border border-stone-200 p-4">
                  <Phone className="w-5 h-5 text-[#8C6812] mb-2"/>
                  <p className="text-sm font-semibold text-slate-900">Direct Visits</p>
                  <p className="text-[11px] text-slate-600 mt-1">+91 7054133390 direct coordination</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Suspense fallback={<LiveSectionFallback/>}>
        <LiveDataSections/>
      </Suspense>

      {/* Steady Lead Capture Section */}
      <section id="contact" className="max-w-7xl mx-auto px-4 sm:px-6 py-20 border-t border-stone-200">
        <div className="grid lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 space-y-4">
            <p className="text-xs uppercase tracking-[0.2em] text-[#9A7418] font-semibold">
              Direct Advisory
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
              Plan Your Jaipur Site Visit With Transparent Guidance
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed max-w-xl">
              Share your budget, preferred corridor, and timeline. Mr. Kedar Kholiya&apos;s team will
              shortlist verified JDA &amp; RERA approved options and walk you through layout maps and
              documentation in person.
            </p>
            <div className="pt-2 space-y-2 text-sm text-slate-700">
              <p>Direct Call / WhatsApp: <strong className="text-slate-900">+91 7054133390</strong></p>
              <p>Portal: <strong className="text-slate-900">[www.jaipurprimeestate.com](https://www.jaipurprimeestate.com)</strong></p>
            </div>
          </div>

          <div className="lg:col-span-6">
            <LeadCaptureForm source="homepage"/>
          </div>
        </div>
      </section>

      {/* Minimal Architectural Footer */}
      <CorridorStrip />
      <footer className="border-t border-stone-200 bg-[#050608] py-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="text-base font-semibold text-[#8C6812]">Jaipur PrimeEstate</p>
            <p className="text-xs text-slate-500 mt-1">
              JDA &amp; RERA Approved Plots in Jaipur · Managed by Mr. Kedar Kholiya
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs text-slate-600">
            <a href="#properties" className="hover:text-slate-900">Inventory</a>
            <a href="#calculator" className="hover:text-slate-900">Calculator</a>
            <a href="#advisor" className="hover:text-slate-900">AI Advisor</a>
            <Link className="hover:text-[#8C6812]" href="/admin">Admin</Link>
            <a href="tel:+917054133390" className="text-slate-900 font-medium">+91 7054133390</a>
          </div>
        </div>
      </footer>
    </div>
  );
}