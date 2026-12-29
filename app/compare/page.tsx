import TrackEvent from '@/components/TrackEvent';
import { Suspense } from 'react';
import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import CompareClient from '@/components/CompareClient';
import { SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  title: 'Compare Jaipur Plots Side-by-Side | Jaipur PrimeEstate',
  description:
    'Compare up to 4 verified JDA & RERA approved plots across Jaipur by price, road width, plot size, approval status, and amenities.',
  alternates: { canonical: `${SITE_URL}/compare` },
  robots: { index: false, follow: true },
};

export default function ComparePage() {
  return (
    <div className="min-h-screen bg-[#FAF8F4] text-slate-900">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8">
        <div className="max-w-3xl space-y-2.5">
          <p className="text-xs uppercase tracking-[0.2em] text-[#9A7418] font-semibold">
            Shortlist &amp; Compare
          </p>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900">
            Compare Jaipur Plots Side-by-Side
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed">
            Evaluate shortlisted residential and township plots across approvals, pricing, road
            widths, and possession timelines, then copy a shareable comparison link or send it
            straight on WhatsApp.
          </p>
        </div>

        <Suspense
          fallback={
            <div className="h-64 rounded-2xl border border-stone-200 bg-white animate-pulse" />
          }
        >
          <TrackEvent eventType="compare_view" path="/compare" />
      <CompareClient />
        </Suspense>
      </main>
    </div>
  );
}