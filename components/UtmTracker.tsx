'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { captureUtmFromSearch } from '@/lib/utm';

export default function UtmTracker() {
  const searchParams = useSearchParams();
  const query = searchParams.toString();

  useEffect(() => {
    if (!query) return;
    captureUtmFromSearch(`?${query}`);
  }, [query]);

  return null;
}