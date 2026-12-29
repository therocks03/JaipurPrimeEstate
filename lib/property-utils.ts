import { CORRIDORS } from '@/lib/corridors';

// Kept local so this module only depends on guaranteed slug/name fields of CORRIDORS
const CORRIDOR_KEYWORDS: Record<string, string[]> = {
  'tonk-road': ['tonk road', 'tonk rd', 'shivdaspura', 'chaksu', 'sitapura', 'watika'],
  'ajmer-road': ['ajmer road', 'ajmer rd', 'bhankrota', 'mahapura', 'bagru', 'jaipur-ajmer', 'nh-48', 'nh 48'],
  'ring-road': ['ring road', 'ring rd'],
  'mahindra-sez': ['mahindra sez', 'sez', 'kalwara', 'neota', 'jhai'],
  'kota-highway': ['kota highway', 'kota road', 'nh-52', 'nh 52', 'tonk-kota'],
  'bhilwara-highway': ['bhilwara highway', 'bhilwara road', 'diggi', 'malpura', 'phagi'],
  jagatpura: ['jagatpura', 'mahal road', 'akshaya patra', 'bombay hospital'],
  'pratap-nagar': ['pratap nagar', 'sanganer', 'haldi ghati', 'sector 2', 'gulab vihar'],
};

export interface PropertyCardItem {
  id: number;
  slug: string;
  name: string;
  price: string | null;
  plot_size: string | null;
  location: string | null;
  tag: string | null;
  road_width: string | null;
  rera_number: string | null;
  status: string | null;
  image_url: string | null;
}

export function matchCorridorSlugs(location: string | null, name?: string | null): string[] {
  const haystack = `${location || ''} ${name || ''}`.toLowerCase();
  if (!haystack.trim()) return [];
  const matches: string[] = [];
  for (const corridor of CORRIDORS) {
    const terms = CORRIDOR_KEYWORDS[corridor.slug] || [corridor.name.toLowerCase()];
    if (terms.some((term) => haystack.includes(term))) {
      matches.push(corridor.slug);
    }
  }
  return matches;
}

export function getPrimaryCorridor(location: string | null, name?: string | null) {
  const slugs = matchCorridorSlugs(location, name);
  if (slugs.length === 0) return null;
  return CORRIDORS.find((c) => c.slug === slugs[0]) || null;
}

// Separates per-unit rates (group 0) from lump-sum totals (group 1) and unpriced (group 2)
export function parsePlotPrice(raw: string | null): { group: number; value: number } {
  if (!raw || /request|call|tbd|soon/i.test(raw)) {
    return { group: 2, value: Number.POSITIVE_INFINITY };
  }
  const numMatch = raw.match(/\d+(?:,\d+)*(?:\.\d+)?/);
  if (!numMatch) {
    return { group: 2, value: Number.POSITIVE_INFINITY };
  }
  let value = parseFloat(numMatch[0].replace(/,/g, ''));
  if (!Number.isFinite(value)) {
    return { group: 2, value: Number.POSITIVE_INFINITY };
  }

  if (/\b(cr|crore|crores)\b/i.test(raw)) {
    value *= 10_000_000;
  } else if (/\b(lakh|lakhs|lac|lacs)\b|\d\s*l\b/i.test(raw)) {
    value *= 100_000;
  } else if (/\d\s*k\b/i.test(raw)) {
    value *= 1_000;
  }

  const isPerUnit = /(\/|per)\s*(sq|yard|yd|gaj|ft|mtr|m\b)/i.test(raw);
  return { group: isPerUnit ? 0 : 1, value };
}

export function normalizeIndianPhone(raw: string | null): string {
  const digits = (raw || '').replace(/\D+/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
  return digits;
}