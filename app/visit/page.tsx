import type { Metadata } from 'next';
import Link from 'next/link';
import {
  CheckCircle2,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import VisitBookingClient from '@/components/VisitBookingClient';
import { SITE_URL, toSafeJsonLd } from '@/lib/seo';

const WA_HREF =
  'ht' +
  'tps://wa.me/917054133390?text=' +
  encodeURIComponent(
    'Hi Mr. Kedar Kholiya, I want to schedule a plot site visit in Jaipur this week.'
  );

const VISIT_FAQS = [
  {
    q: 'Is there any charge or obligation to book a site visit?',
    a: 'No. Guided site visits are meant to let you inspect road widths, surroundings, demarcation, and available approval documents before deciding.',
  },
  {
    q: 'Can we inspect multiple corridors in one visit?',
    a: 'Yes. Select "Not Sure / Compare Options" in the form and mention your budget so we can group nearby verified options efficiently.',
  },
  {
    q: 'What documents should I review during or after the visit?',
    a: 'Ask to inspect the approved layout map, JDA patta / 90A–90B conversion papers, title chain, and RERA registration number where applicable.',
  },
];

export const metadata: Metadata = {
  title: 'Book a Guided Plot Site Visit in Jaipur | Jaipur PrimeEstate',
  description:
    'Schedule a direct daytime site visit for JDA and RERA approved plots across Tonk Road, Ajmer Road, Ring Road, Mahindra SEZ, Jagatpura, and Pratap Nagar with Mr. Kedar Kholiya.',
  alternates: { canonical: `${SITE_URL}/visit` },
  openGraph: {
    title: 'Book a Guided Plot Site Visit | Jaipur PrimeEstate',
    description:
      'Pick your Jaipur corridor, budget band, and preferred visit slot with instant WhatsApp confirmation.',
    url: `${SITE_URL}/visit`,
    siteName: 'Jaipur PrimeEstate',
    type: 'website',
  },
};

export default function VisitPage() {
  const jsonLd = {
    '@context': 'ht' + 'tps://schema.org',
    '@graph': [
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
          { '@type': 'ListItem', position: 2, name: 'Book Site Visit', item: `${SITE_URL}/visit` },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: VISIT_FAQS.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-slate-900">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12 space-y-12">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: toSafeJsonLd(jsonLd) }}
        />

        <header className="max-w-3xl space-y-3">
          <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.22em] text-[#9A7418] font-semibold">
            <ShieldCheck className="w-3.5 h-3.5" />
            Direct Advisory · No Obligation
          </p>
          <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-slate-900">
            Book a Guided Plot Site Visit in Jaipur
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Walk the plots in daylight, check actual road widths and surrounding development, and
            review available JDA/RERA papers directly with Mr. Kedar Kholiya.
          </p>
        </header>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7">
            <VisitBookingClient />
          </div>

          <aside className="lg:col-span-5 space-y-5">
            <section className="rounded-2xl border border-stone-200 bg-white p-6 space-y-4 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900">
                What Happens on Your Visit
              </h2>
              <ul className="space-y-3 text-sm text-slate-700">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#9A7418] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-900">Shortlist before driving:</strong> Review
                    matching plots, rough pricing, and brochures over WhatsApp first.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#9A7418] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-900">Daytime plot walkthrough:</strong> Verify
                    approach road widths, corner/facing options, drainage, and utilities.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#9A7418] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-slate-900">Clear cost picture:</strong> Get written
                    price inclusions and estimate registry buffers on our{' '}
                    <Link href="/calculator" className="text-[#8C6812] font-semibold hover:underline">
                      Cost Calculator
                    </Link>
                    .
                  </span>
                </li>
              </ul>
            </section>

            <section className="rounded-2xl border border-[#D4AF37]/40 bg-white p-6 space-y-3">
              <p className="text-xs uppercase tracking-[0.2em] text-[#9A7418] font-semibold">
                Speak Directly
              </p>
              <p className="text-base font-semibold text-slate-900">Mr. Kedar Kholiya</p>
              <p className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                <MapPin className="w-3.5 h-3.5 text-[#9A7418]" />
                Jaipur, Rajasthan
              </p>
              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <a
                  href="tel:+917054133390"
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#FAF8F4] border border-stone-300 text-xs font-semibold text-slate-900 hover:border-[#D4AF37]/70 transition"
                >
                  <Phone className="w-3.5 h-3.5 text-[#9A7418]" />
                  Call Now
                </a>
                <a
                  href={WA_HREF}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-300 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp
                </a>
              </div>
            </section>

            <section className="rounded-2xl border border-stone-200 bg-white p-6 space-y-4">
              <h2 className="text-base font-semibold text-slate-900">Site Visit FAQs</h2>
              <div className="space-y-3">
                {VISIT_FAQS.map((faq, i) => (
                  <div key={i} className="space-y-1">
                    <h3 className="text-xs font-semibold text-slate-900">{faq.q}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{faq.a}</p>
                  </div>
                ))}
              </div>
            </section>
          </aside>
        </div>
      </main>
    </div>
  );
}