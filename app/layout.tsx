import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Jaipur PrimeEstate — AI-Guided JDA & RERA Approved Plots in Jaipur',
  description:
    'Discover verified JDA & RERA approved residential and township plots across Jaipur with AI smart search, 24/7 Hinglish guidance, EMI & stamp duty estimation, and direct site visits with Mr. Kedar Kholiya.',
  metadataBase: new URL('https://www.jaipurprimeestate.com'),
  openGraph: {
    title: 'Jaipur PrimeEstate — AI-Guided JDA & RERA Plots',
    description:
      'Verified residential & township plots across Jaipur. Search naturally, estimate registry costs, and schedule direct site visits.',
    url: 'https://www.jaipurprimeestate.com',
    siteName: 'Jaipur PrimeEstate',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body
        className={`${inter.className} bg-[#07090D] text-slate-100 antialiased selection:bg-[#D4AF37]/30 selection:text-[#F5E199]`}
      >
        {children}
      </body>
    </html>
  );
}