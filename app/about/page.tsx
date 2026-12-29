import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import { SITE_URL, toSafeJsonLd } from '@/lib/seo';

const WA_HREF =
  'ht' +
  'tps://wa.me/917054133390?text=' +
  encodeURIComponent('Hi Mr. Kedar Kholiya, I would like to discuss verified residential plots in Jaipur.');

export const metadata: Metadata = {
  title: 'About Jaipur PrimeEstate & Verification Process',
  description:
    'Learn how Jaipur PrimeEstate, managed by Mr. Kedar Kholiya, evaluates JDA & RERA approved residential and township plots across Jaipur.',
  alternates: { canonical: `${SITE_URL}/about` },
  openGraph: {
    title: 'About Jaipur PrimeEstate',
    description:
      'Transparent, document-first plot advisory across Tonk Road, Ajmer Road, Ring Road, Mahindra SEZ, Jagatpura, and Pratap Nagar.',
    url: `${SITE_URL}/about`,
    siteName: 'Jaipur PrimeEstate',
    type: 'website',
  },
};

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Requirement & Budget Fit',
    detail:
      'Start with your target budget, preferred Jaipur corridor, plot size, and buying timeline via our Hinglish AI Advisor or direct WhatsApp call.',
  },
  {
    step: '02',
    title: 'Document & Approval Walkthrough',
    detail:
      'Review available JDA layout approvals, 90A/90B conversion papers, patta readiness, and official RERA Rajasthan portal identifiers where applicable.',
  },
  {
    step: '03',
    title: 'Daytime Physical Site Visit',
    detail:
      'Inspect actual approach road widths, plot demarcation, surrounding development, utility access, and connectivity before making any booking decision.',
  },
  {
    step: '04',
    title: 'Cost Clarity & Next Steps',
    detail:
      'Estimate agreement value, PLC, stamp duty/registration buffers, and plot-loan readiness using our cost sheet tool prior to independent legal check and registry.',
  },
];

export default function AboutPage() {
  const jsonLd = {
    '@context': 'ht' + 'tps://schema.org',
    '@type': 'AboutPage',
    name: 'About Jaipur PrimeEstate',
    url: `${SITE_URL}/about`,
    mainEntity: {
      '@type': 'RealEstateAgent',
      name: 'Jaipur PrimeEstate',
      url: SITE_URL,
      telephone: '+91-7054133390',
      founder: {
        '@type': 'Person',
        name: 'Kedar Kholiya',
      },
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Jaipur',
        addressRegion: 'Rajasthan',
        addressCountry: 'IN',
      },
    },
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-slate-900">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: toSafeJsonLd(jsonLd) }}
        />

        <header className="space-y-4 max-w-3xl">
          <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.22em] text-[#9A7418] font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            About Jaipur PrimeEstate
          </p>
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-slate-900">
            Clear, document-first plot guidance across Jaipur
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Jaipur PrimeEstate is a Jaipur-focused plotted property advisory managed by{' '}
            <strong className="text-slate-900">Mr. Kedar Kholiya</strong>. Our platform brings
            together verified listing specs, side-by-side comparisons, printable A4 brochures,
            budgeting tools, and direct site visits so buyers can evaluate options calmly before
            committing.
          </p>
        </header>

        <section className="space-y-5">
          <h2 className="text-2xl font-semibold text-slate-900">Our 4-Step Buyer Process</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {PROCESS_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-stone-200 bg-white p-6 space-y-2.5 shadow-sm"
              >
                <span className="text-xs font-bold tracking-[0.2em] text-[#9A7418]">
                  STEP {item.step}
                </span>
                <h3 className="text-lg font-semibold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border border-stone-200 bg-white p-6 sm:p-8 space-y-4">
          <h2 className="text-xl font-semibold text-slate-900">Coverage Across Jaipur</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            We focus on residential and township corridors across Jaipur, including Tonk Road,
            Ajmer Road, Ring Road, Mahindra SEZ, Kota Highway, Bhilwara Highway, Jagatpura, and
            Pratap Nagar.
          </p>
          <ul className="grid sm:grid-cols-2 gap-2.5 pt-1 text-sm text-slate-700">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#9A7418] shrink-0 mt-0.5" />
              Side-by-side comparison across up to 4 shortlisted plots
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#9A7418] shrink-0 mt-0.5" />
              Printable A4 property brochures and cost-sheet PDFs
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#9A7418] shrink-0 mt-0.5" />
              24/7 Hinglish AI Advisor with direct WhatsApp handoff
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#9A7418] shrink-0 mt-0.5" />
              Direct communication with Mr. Kedar Kholiya (no call-center layers)
            </li>
          </ul>
          <p className="text-xs text-slate-500 pt-2">
            Buyers should independently verify original title deeds, JDA/municipal records,
            current DLC/stamp duty rates, and RERA registration status with a qualified advocate
            or relevant official portals before signing an agreement or executing registry.
          </p>
        </section>

        <section className="rounded-2xl border border-[#D4AF37]/50 bg-white p-6 sm:p-8 flex flex-wrap items-center justify-between gap-5">
          <div className="space-y-1.5">
            <p className="text-xs uppercase tracking-[0.2em] text-[#9A7418] font-semibold">
              Direct Contact
            </p>
            <h2 className="text-xl font-semibold text-slate-900">Mr. Kedar Kholiya</h2>
            <p className="inline-flex items-center gap-1.5 text-sm text-slate-600">
              <MapPin className="w-4 h-4 text-[#9A7418]" />
              Jaipur, Rajasthan, India
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <a
              href="tel:+917054133390"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FAF8F4] border border-stone-300 text-xs font-semibold text-slate-900 hover:border-[#D4AF37]/70 transition"
            >
              <Phone className="w-3.5 h-3.5 text-[#9A7418]" />
              +91 7054133390
            </a>
            <a
              href={WA_HREF}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#D4AF37] text-[#07090D] text-xs font-semibold hover:bg-[#E5C76B] transition"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp Directly
            </a>
            <Link
              href="/property"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white border border-stone-300 text-xs font-semibold text-slate-800 hover:border-[#D4AF37]/70 transition"
            >
              Browse Plots
              <ArrowRight className="w-3.5 h-3.5 text-[#9A7418]" />
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}