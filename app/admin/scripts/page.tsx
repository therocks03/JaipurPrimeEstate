import type { Metadata } from 'next';
import AdminScriptsClient from '@/components/AdminScriptsClient';

export const metadata: Metadata = {
  title: 'Call Sheet & WhatsApp Scripts | Jaipur PrimeEstate Admin',
  robots: { index: false, follow: false },
};

export default function AdminScriptsPage() {
  return (
    <div className="min-h-screen bg-[#FAF8F4] text-slate-900 print:bg-white">
      <AdminScriptsClient />
    </div>
  );
}