'use client';

import { useEffect, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';

export type TrackEventType =
  | 'property_view'
  | 'brochure_view'
  | 'corridor_view'
  | 'calculator_view'
  | 'compare_view';

export default function TrackEvent({
  eventType,
  path,
  propertySlug,
  corridorSlug,
}: {
  eventType: TrackEventType;
  path: string;
  propertySlug?: string;
  corridorSlug?: string;
}) {
  const sentRef = useRef(false);

  useEffect(() => {
    if (sentRef.current) return;
    sentRef.current = true;

    if (
      typeof navigator !== 'undefined' &&
      /bot|crawl|spider|slurp|lighthouse|headless/i.test(navigator.userAgent)
    ) {
      return;
    }

    const supabase = createClient();
    const record = async () => {
      try {
        await supabase.from('site_events').insert([
          {
            event_type: eventType,
            path: path.slice(0, 240),
            property_slug: propertySlug ? propertySlug.slice(0, 160) : null,
            corridor_slug: corridorSlug ? corridorSlug.slice(0, 80) : null,
          },
        ]);
      } catch {
        // Non-critical analytics should never interrupt browsing
      }
    };

    void record();
  }, [eventType, path, propertySlug, corridorSlug]);

  return null;
}