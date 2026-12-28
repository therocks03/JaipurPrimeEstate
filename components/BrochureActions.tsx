'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Link2, MessageCircle, Printer } from 'lucide-react';

const SITE_URL = 'ht' + 'tps://www.jaipurprimeestate.com';
const WA_ORIGIN = 'ht' + 'tps://wa.me';

export default function BrochureActions({
  slug,
  name,
  location,
  price,
  plotSize,
  tag,
}: {
  slug: string;
  name: string;
  location: string | null;
  price: string | null;
  plotSize: string | null;
  tag: string | null;
}) {
  const [copied, setCopied] = useState(false);

  const brochureUrl = `${SITE_URL}/property/${slug}/brochure`;
  const waText = [
    `*${name}* — Property Brochure`,
    location ? `Location: ${location}` : '',
    price ? `Price: ${price}` : '',
    plotSize ? `Plot Size: ${plotSize}` : '',
    tag ? `Approval: ${tag}` : '',
    `Printable brochure: ${brochureUrl}`,
    'Direct contact: Mr. Kedar Kholiya (+91 7054133390)',
  ]
    .filter(Boolean)
    .join('\n');

  const handleCopy = async () => {
    try {
      const targetUrl =
        typeof window !== 'undefined' ? window.location.href : brochureUrl;
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted browser contexts
    }
  };

  return (
    <div className="print:hidden max-w-4xl mx-auto px-4 pt-6 pb-4 flex flex-wrap items-center justify-between gap-3">
      <Link
        href={`/property/${slug}`}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-[#8C6812] transition"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Property Page
      </Link>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-stone-300 text-xs font-semibold text-slate-800 hover:border-[#D4AF37]/70 transition"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Link2 className="w-3.5 h-3.5" />}
          {copied ? 'Link Copied' : 'Copy Link'}
        </button>

        <a
          href={`${WA_ORIGIN}/?text=${encodeURIComponent(waText)}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-300 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          Share on WhatsApp
        </a>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#E5C76B] to-[#C49B2A] text-[#07090D] text-xs font-semibold hover:brightness-105 transition"
        >
          <Printer className="w-3.5 h-3.5" />
          Print / Save PDF
        </button>
      </div>
    </div>
  );
}