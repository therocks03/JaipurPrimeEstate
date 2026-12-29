import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { SITE_URL, toSafeJsonLd } from '@/lib/seo';
import UtmTracker from '@/components/UtmTracker';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Jaipur PrimeEstate — AI-Guided JDA & RERA Approved Plots in Jaipur',
  description:
    'Discover verified JDA & RERA approved residential and township plots across Jaipur with AI smart search, 24/7 Hinglish guidance, EMI & stamp duty estimation, and direct site visits with Mr. Kedar Kholiya.',
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: 'Jaipur PrimeEstate — AI-Guided JDA & RERA Plots',
    description:
      'Verified residential & township plots across Jaipur. Search naturally, estimate registry costs, and schedule direct site visits.',
    url: SITE_URL,
    siteName: 'Jaipur PrimeEstate',
    locale: 'en_IN',
    type: 'website',
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'RealEstateAgent',
      '@id': `${SITE_URL}/#organization`,
      name: 'Jaipur PrimeEstate',
      url: SITE_URL,
      telephone: '+91-7054133390',
      description:
        'JDA & RERA approved residential and township plots across Jaipur with transparent documentation and direct site visits.',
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
      areaServed: {
        '@type': 'City',
        name: 'Jaipur',
        containedInPlace: {
          '@type': 'State',
          name: 'Rajasthan',
        },
      },
    },
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'Jaipur PrimeEstate',
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${inter.className} bg-[#FAF8F4] text-slate-900 antialiased selection:bg-[#D4AF37]/30 selection:text-slate-900`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: toSafeJsonLd(jsonLd) }}
        />
        <Suspense fallback={null}>
          <UtmTracker />
        </Suspense>
        {children}
      </body>
    </html>
  );
}