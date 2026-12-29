import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Privacy Policy | Jaipur PrimeEstate',
  description:
    'How Jaipur PrimeEstate collects, stores, uses, and protects inquiry details, shortlist preferences, and anonymous page-view metrics.',
  alternates: { canonical: `${SITE_URL}/privacy-policy` },
};

export default function PrivacyPolicyPage() {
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
            Legal &amp; Privacy
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight">
            Privacy Policy
          </h1>
          <p className="text-xs text-slate-500">Last updated: December 2026</p>
        </header>

        <div className="space-y-6 text-sm text-slate-700 leading-relaxed">
          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">1. Information You Share</h2>
            <p>
              When you submit a site-visit form, property inquiry, or save your requirement inside
              the website AI Advisor, we collect the details you voluntarily provide—such as your
              name, phone/WhatsApp number, email address (if entered), plot interest, approximate
              budget, preferred corridor, buying timeline, and message.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">2. How We Use Inquiry Details</h2>
            <p>
              Inquiry information is used solely to respond to your request, shortlist relevant
              Jaipur plot options, coordinate site visits, and maintain internal follow-up notes.
              We do not sell your personal contact details to third-party marketing lists.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">
              3. Service Providers &amp; Storage
            </h2>
            <p>
              Website inquiries and listings are hosted using standard cloud infrastructure
              (including Supabase for database/storage and Vercel for web hosting). Prompts typed
              into the AI Smart Search or AI Advisor are processed by Google Gemini APIs to return
              property matches and answers; avoid entering sensitive ID numbers, bank details, or
              passwords in chat boxes. For internal backup, our administrator may periodically
              mirror inquiry records into a private Google Sheet.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">
              4. Browser Storage &amp; Anonymous Metrics
            </h2>
            <p>
              Our Plot Comparison Shortlist saves up to 4 selected plot slugs locally inside your
              browser&rsquo;s <code>localStorage</code> so your shortlist persists between pages.
              We also record anonymous aggregate page-view counts (such as which property or
              corridor pages are opened) without collecting phone numbers, IP addresses, or
              advertising tracker cookies.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">
              5. Third-Party Links (WhatsApp &amp; Maps)
            </h2>
            <p>
              Clicking a WhatsApp button (<code>wa.me</code>), Google Maps link, or Facebook share
              button takes you to those external platforms, which govern your data under their own
              privacy policies.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-semibold text-slate-900">
              6. Data Retention, Correction &amp; Deletion
            </h2>
            <p>
              Inquiry data is generally retained only as long as reasonably needed to service your
              property request and maintain basic business records. Consistent with applicable
              Indian data-protection rules (including the Digital Personal Data Protection Act,
              2023 as brought into force), you may request access, correction, or deletion of your
              submitted contact details by calling or messaging Mr. Kedar Kholiya at{' '}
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