import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const ADMIN_EMAIL = 'admin@jaipurprimeestate.com';
const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
const MAX_BYTES = 4 * 1024 * 1024; // stay safely under Vercel's 4.5 MB request body limit
const ALLOWED_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);

interface HeroCrop {
  ymin: number;
  xmin: number;
  ymax: number;
  xmax: number;
}

interface ExtractedFields {
  name: string;
  slug: string;
  location: string;
  price: string;
  plot_size: string;
  tag: string;
  rera_number: string;
  road_width: string;
  possession: string;
  type: string;
  map_url: string;
  amenities: string[];
  description: string;
}

const REQUIRED_REVIEW_FIELDS: Array<[Exclude<keyof ExtractedFields, 'slug' | 'amenities'>, string]> = [
  ['name', 'Project / Plot Name'],
  ['location', 'Area / Location'],
  ['price', 'Price'],
  ['plot_size', 'Plot Size'],
  ['tag', 'Approval Tag (JDA / RERA)'],
  ['rera_number', 'RERA Number'],
  ['road_width', 'Road Width'],
  ['possession', 'Possession'],
  ['type', 'Property Type'],
  ['map_url', 'Google Maps Link'],
  ['description', 'Description'],
];

const FLYER_PROMPT = `You are a careful real estate data extractor for Jaipur PrimeEstate (Jaipur, Rajasthan).
Read the attached property pamphlet, brochure, or flyer (may contain English, Hindi, or Hinglish text).
Return ONLY a single valid JSON object matching this exact schema. Do NOT invent, assume, or estimate missing facts — if a field is not clearly printed on the flyer, return "" (or [] for arrays, or null for hero_crop).

{
  "name": "Project or township name (string)",
  "location": "Specific road/locality/area in Jaipur printed on flyer (string)",
  "price": "Price exactly as shown, e.g. '₹24,900 / sq. yd.' or '₹22 Lakh onwards' (string)",
  "plot_size": "Plot sizes / Gaj / sq. yd. range printed on flyer (string)",
  "tag": "Short approval/highlight badge printed on flyer, e.g. 'JDA Approved' or 'RERA Registered' (string)",
  "rera_number": "Exact RERA registration number if printed, else '' (string)",
  "road_width": "Road width(s) printed on flyer, e.g. '30 ft / 40 ft / 60 ft' (string)",
  "possession": "Possession status/timeline if printed (string)",
  "type": "e.g. 'Residential Plot', 'Villa', 'Farmhouse', 'Commercial Plot' only if stated (string)",
  "map_url": "Google Maps URL only if printed explicitly (string)",
  "amenities": ["Short amenity names printed on flyer, e.g. 'Park', 'Gate', 'Sewage'"],
  "description": "Concise 2-4 sentence listing description in clear English using only facts visible on the flyer. No exaggerated promises.",
  "hero_crop": { "ymin": 0, "xmin": 0, "ymax": 1000, "xmax": 1000 } or null,
  "warnings": ["Short notes flagging blurry text, conflicting prices, Hindi text to double-check, or small-print RERA numbers"]
}

Rules for hero_crop:
- Coordinates are normalized integers from 0 to 1000 relative to the image height/width.
- Only return hero_crop if this is an image containing a clearly visible property/gate/aerial/3D render photo region (NOT a logo, QR code, or phone-number footer).
- Exclude big headline/text overlays if possible so the crop looks like a clean listing cover photo.
- If the flyer is a PDF, pure text graphic, or has no clean photo area, return null.`;

function cleanString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function makeSlug(rawName: string): string {
  return rawName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70);
}

function cleanAmenities(value: unknown): string[] {
  if (Array.isArray(value)) {
    return Array.from(
      new Set(
        value
          .map((item) => (typeof item === 'string' ? item.trim() : ''))
          .filter(Boolean)
      )
    ).slice(0, 20);
  }
  if (typeof value === 'string' && value.trim()) {
    return Array.from(
      new Set(
        value
          .split(/[,•|;\n]+/)
          .map((item) => item.trim())
          .filter(Boolean)
      )
    ).slice(0, 20);
  }
  return [];
}

function sanitizeCrop(raw: unknown, isPdf: boolean): HeroCrop | null {
  if (isPdf || !raw || typeof raw !== 'object') return null;
  const c = raw as Record<string, unknown>;
  const ymin = Number(c.ymin);
  const xmin = Number(c.xmin);
  const ymax = Number(c.ymax);
  const xmax = Number(c.xmax);
  if (![ymin, xmin, ymax, xmax].every(Number.isFinite)) return null;

  const cy1 = Math.max(0, Math.min(1000, Math.round(ymin)));
  const cx1 = Math.max(0, Math.min(1000, Math.round(xmin)));
  const cy2 = Math.max(0, Math.min(1000, Math.round(ymax)));
  const cx2 = Math.max(0, Math.min(1000, Math.round(xmax)));

  // Ignore tiny slivers (logos/icons) or near-full-flyer boxes
  if (cy2 - cy1 < 140 || cx2 - cx1 < 140) return null;
  if (cy2 - cy1 > 920 && cx2 - cx1 > 920) return null;
  return { ymin: cy1, xmin: cx1, ymax: cy2, xmax: cx2 };
}

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user || (userData.user.email || '').toLowerCase() !== ADMIN_EMAIL) {
      return NextResponse.json(
        { error: 'Unauthorized. Sign in as admin first.' },
        { status: 401 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is not configured in server environment variables.' },
        { status: 500 }
      );
    }

    const model = (process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL).trim();
    if (!model) {
      return NextResponse.json(
        { error: 'GEMINI_MODEL is not configured. Set GEMINI_MODEL in Vercel Environment Variables.' },
        { status: 500 }
      );
    }

    const formData = await req.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No flyer file uploaded.' }, { status: 400 });
    }
    if (!ALLOWED_MIMES.has(file.type)) {
      return NextResponse.json(
        { error: 'Unsupported file type. Upload a JPG, PNG, WebP image, or PDF flyer.' },
        { status: 400 }
      );
    }
    if (file.size === 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: 'File must be between 1 byte and 4 MB (Vercel body limit). Use a compressed image or smaller PDF.' },
        { status: 413 }
      );
    }

    const isPdf = file.type === 'application/pdf';
    const base64Data = Buffer.from(await file.arrayBuffer()).toString('base64');

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: FLYER_PROMPT },
                {
                  inline_data: {
                    mime_type: file.type,
                    data: base64Data,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            temperature: 0.1,
            responseMimeType: 'application/json',
          },
        }),
      }
    );

    if (!geminiRes.ok) {
      const errBody = await geminiRes.text().catch(() => '');
      return NextResponse.json(
        { error: `Gemini API returned HTTP ${geminiRes.status}: ${errBody.slice(0, 240)}` },
        { status: 502 }
      );
    }

    const geminiJson = await geminiRes.json();
    const parts = Array.isArray(geminiJson?.candidates?.[0]?.content?.parts)
      ? geminiJson.candidates[0].content.parts
      : [];
    const rawText = parts
      .filter((p: { thought?: boolean; text?: string }) => !p?.thought && typeof p?.text === 'string')
      .map((p: { text: string }) => p.text)
      .join('')
      .trim();

    if (!rawText) {
      return NextResponse.json(
        { error: 'Gemini returned an empty response for this flyer.' },
        { status: 502 }
      );
    }

    const cleanedJson = rawText
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '')
      .trim();

    let parsed: Record<string, unknown>;
    try {
      parsed = JSON.parse(cleanedJson) as Record<string, unknown>;
    } catch {
      return NextResponse.json(
        { error: 'Could not parse AI response as JSON. Try a clearer, upright flyer image.' },
        { status: 502 }
      );
    }

    const name = cleanString(parsed.name);
    const fields: ExtractedFields = {
      name,
      slug: name ? makeSlug(name) : '',
      location: cleanString(parsed.location),
      price: cleanString(parsed.price),
      plot_size: cleanString(parsed.plot_size),
      tag: cleanString(parsed.tag),
      rera_number: cleanString(parsed.rera_number),
      road_width: cleanString(parsed.road_width),
      possession: cleanString(parsed.possession),
      type: cleanString(parsed.type),
      map_url: cleanString(parsed.map_url),
      amenities: cleanAmenities(parsed.amenities),
      description: cleanString(parsed.description),
    };

    const filled_fields: string[] = [];
    const missing_fields: string[] = [];
    for (const [key, label] of REQUIRED_REVIEW_FIELDS) {
      if (fields[key]) filled_fields.push(label);
      else missing_fields.push(label);
    }
    if (fields.amenities.length > 0) filled_fields.push('Amenities');
    else missing_fields.push('Amenities');

    const warnings = Array.isArray(parsed.warnings)
      ? parsed.warnings
          .map((w) => (typeof w === 'string' ? w.trim() : ''))
          .filter(Boolean)
          .slice(0, 6)
      : [];

    const hero_crop = sanitizeCrop(parsed.hero_crop, isPdf);

    return NextResponse.json({
      fields,
      hero_crop,
      filled_fields,
      missing_fields,
      warnings,
      source_type: isPdf ? 'pdf' : 'image',
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected flyer parsing error.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}