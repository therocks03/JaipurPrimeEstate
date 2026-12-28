export const COMPARE_STORAGE_KEY = 'jpe_compare_slugs';
export const COMPARE_EVENT = 'jpe-compare-updated';
export const MAX_COMPARE = 4;

export function readShortlist(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(COMPARE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(
        parsed
          .filter((item): item is string => typeof item === 'string')
          .map((item) => item.trim())
          .filter(Boolean)
      )
    ).slice(0, MAX_COMPARE);
  } catch {
    return [];
  }
}

export function writeShortlist(slugs: string[]): string[] {
  const unique = Array.from(
    new Set(slugs.map((s) => s.trim()).filter(Boolean))
  ).slice(0, MAX_COMPARE);

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(unique));
      window.dispatchEvent(new Event(COMPARE_EVENT));
    } catch {
      // Ignore storage quota or private-mode errors
    }
  }
  return unique;
}

export function toggleShortlist(slug: string): {
  slugs: string[];
  added: boolean;
  limitReached: boolean;
} {
  const current = readShortlist();
  if (current.includes(slug)) {
    const next = writeShortlist(current.filter((s) => s !== slug));
    return { slugs: next, added: false, limitReached: false };
  }
  if (current.length >= MAX_COMPARE) {
    return { slugs: current, added: false, limitReached: true };
  }
  const next = writeShortlist([...current, slug]);
  return { slugs: next, added: true, limitReached: false };
}

export function removeFromShortlist(slug: string): string[] {
  return writeShortlist(readShortlist().filter((s) => s !== slug));
}