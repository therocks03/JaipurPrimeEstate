export const UTM_STORAGE_KEY = 'jpe_utm_attribution';

export interface UtmData {
  source?: string;
  medium?: string;
  campaign?: string;
  content?: string;
}

function cleanParam(raw: string | null, maxLen = 40): string | undefined {
  if (!raw) return undefined;
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, maxLen);
  return cleaned || undefined;
}

export function captureUtmFromSearch(search: string): UtmData | null {
  if (typeof window === 'undefined') return null;
  try {
    const params = new URLSearchParams(search);
    const source = cleanParam(params.get('utm_source'), 32);
    const medium = cleanParam(params.get('utm_medium'), 24);
    const campaign = cleanParam(params.get('utm_campaign'), 36);
    const content = cleanParam(params.get('utm_content'), 28);

    if (!source && !campaign) return readStoredUtm();

    const data: UtmData = {};
    if (source) data.source = source;
    if (medium) data.medium = medium;
    if (campaign) data.campaign = campaign;
    if (content) data.content = content;

    window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(data));
    return data;
  } catch {
    return null;
  }
}

export function readStoredUtm(): UtmData | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(UTM_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return {
      source: cleanParam(typeof parsed.source === 'string' ? parsed.source : null, 32),
      medium: cleanParam(typeof parsed.medium === 'string' ? parsed.medium : null, 24),
      campaign: cleanParam(typeof parsed.campaign === 'string' ? parsed.campaign : null, 36),
      content: cleanParam(typeof parsed.content === 'string' ? parsed.content : null, 28),
    };
  } catch {
    return null;
  }
}

export function formatLeadSource(baseSource: string): string {
  const base = baseSource.trim().slice(0, 48) || 'website';
  const utm = readStoredUtm();
  if (!utm || (!utm.source && !utm.campaign)) return base;

  const channel = utm.source || 'direct';
  const tag = utm.campaign ? `${channel}/${utm.campaign}` : channel;
  return `${base} | utm:${tag}`.slice(0, 120);
}