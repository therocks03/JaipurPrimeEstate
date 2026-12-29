import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Terms & Disclaimers | Jaipur PrimeEstate',
  description:
    'Terms of use, listing verification disclaimers, AI tool notices, and calculator limitations for www.jaipurprimeestate.com.',
  alternates: { canonical: `${SITE_URL}/terms` },
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F4] text-slate-900">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-slate-600 hover:text-[#8C6812] transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Home
        </Link>

        <header className="space-y-2 border-b border-stone-200 pb-6">
          <p className="text-xs uppercase tracking-[0.2em] text-[#9A7418] font-semibold">
            Legal &amp; Disclosures
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight">
            Terms &amp; Disclaimers
          </h1>
          <p className="text-xs text-slate-500">Last updated: December 2026</p>
        </header>

        <div className="space-y-6 text-sm text-slate-700 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">
              1. Informational Property Listings
            </h2>
            <p>
              Plot availability, per-sq-yd rates, PLC/corner charges, road widths, amenities, and
              possession timelines displayed on <code>www.jaipurprimeestate.com</code> are provided
              for general informational purposes and may change without prior notice. Exact terms
              are governed solely by the written allotment letter, agreement to sell, and
              registered sale deed.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">
              2. Independent Buyer Due Diligence
            </h2>
            <p>
              Before booking or executing registry, buyers are encouraged to independently verify
              original title chains, JDA/municipal patta approvals, 90A/90B conversion papers,
              encumbrance status, physical plot boundaries, and project registration details on the
              official RERA Rajasthan portal with qualified legal counsel.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">
              3. AI Advisor &amp; Concept Visuals
            </h2>
            <p>
              Responses from the website AI Advisor, Smart Search, and Plot-to-Home concept panels
              are automated assistive outputs and do not constitute formal legal, financial, or
              architectural advice. Any 3D elevation renders shown in listing galleries are
              illustrative visual concepts and do not represent guaranteed construction designs,
              approved building maps, or final deliverables.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">
              4. Cost Sheet, EMI &amp; Area Estimates
            </h2>
            <p>
              Calculations produced by the Plot Cost-Sheet, EMI &amp; Gaj Converter are indicative
              planning estimates based on user-entered percentages. Actual Rajasthan stamp duty,
              surcharge/cess, DLC valuation, registration fees, lender LTV ratios, interest rates,
              and local bigha conversions should be verified directly with the Sub-Registrar office,
              revenue records, or your chosen bank.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">5. Contact &amp; Jurisdiction</h2>
            <p>
              These terms are subject to the laws of India, with courts at Jaipur, Rajasthan having
              jurisdiction over disputes arising from use of this website. For clarifications,
              contact Mr. Kedar Kholiya at{' '}
              <a href="tel:+917054133390" className="text-[#8C6812] font-semibold hover:underline">
                +91 7054133390
              </a>
              .
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}