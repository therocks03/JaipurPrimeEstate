import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const ADMIN_EMAIL = 'admin@jaipurprimeestate.com';
const SITE_URL = 'https://www.jaipurprimeestate.com';

interface PropertySummary {
  id: number;
  slug: string;
  name: string;
  type: string | null;
  status: string | null;
  price: string | null;
  plot_size: string | null;
  location: string | null;
  tag: string | null;
  rera_number: string | null;
  road_width: string | null;
  possession: string | null;
  amenities: string[] | null;
  description: string | null;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-\$/g, '');
}

function cleanJsonText(raw: string) {
  return raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

async function callGeminiJson(prompt: string, apiKey: string) {
  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const endpoint = `[https://generativelanguage.googleapis.com/v1beta/models/$](https://generativelanguage.googleapis.com/v1beta/models/$){encodeURIComponent(model)}:generateContent`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.4,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errText.slice(0, 200)}`);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('Empty AI response.');
  }

  return JSON.parse(cleanJsonText(rawText));
}

function keywordFallback(query: string, properties: PropertySummary[]) {
  const stopWords = new Set([
    'the', 'and', 'for', 'plot', 'plots', 'jaipur', 'with', 'under',
    'near', 'want', 'need', 'show', 'me', 'hai', 'kya', 'tak', 'par', 'pe',
  ]);
  const terms = query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2 && !stopWords.has(t));

  const ranked = properties
    .map((p) => {
      const text = [
        p.name,
        p.location,
        p.tag,
        p.type,
        p.price,
        p.plot_size,
        p.road_width,
        p.possession,
        p.description,
        ...(Array.isArray(p.amenities) ? p.amenities : []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      const matched = terms.filter((t) => text.includes(t));
      return { p, matched };
    })
    .filter((item) => terms.length === 0 || item.matched.length > 0)
    .sort((a, b) => b.matched.length - a.matched.length)
    .slice(0, 6);

  return {
    matches: ranked.map(({ p, matched }) => ({
      id: p.id,
      reason:
        matched.length > 0
          ? `Matched: ${matched.slice(0, 3).join(', ')}`
          : 'Available property in Jaipur',
    })),
    summary:
      ranked.length > 0
        ? `Showing ${ranked.length} matching listing${ranked.length === 1 ? '' : 's'} (keyword match).`
        : 'No exact matches found—try a corridor like Tonk Road, JDA, or Immediate.',
    poweredBy: 'keyword' as const,
  };
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const mode = String(body?.mode || '');
    const apiKey = process.env.GEMINI_API_KEY;
    const supabase = await createClient();

    // PUBLIC: Smart Property Search
    if (mode === 'smart_search') {
      const query = String(body?.query || '').trim().slice(0, 240);
      if (!query) {
        return NextResponse.json({ error: 'Search query is required.' }, { status: 400 });
      }

      const { data: properties, error } = await supabase
        .from('properties')
        .select('id, slug, name, type, status, price, plot_size, location, tag, rera_number, road_width, possession, amenities, description')
        .neq('status', 'Sold')
        .order('created_at', { ascending: false });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      const list = (properties || []) as PropertySummary[];
      if (list.length === 0) {
        return NextResponse.json({
          matches: [],
          summary: 'No active listings available yet.',
          poweredBy: 'keyword',
        });
      }

      if (!apiKey) {
        return NextResponse.json(keywordFallback(query, list));
      }

      try {
        const compactList = list.map((p) => ({
          id: p.id,
          name: p.name,
          location: p.location,
          price: p.price,
          plot_size: p.plot_size,
          tag: p.tag,
          type: p.type,
          road_width: p.road_width,
          possession: p.possession,
          amenities: p.amenities || [],
        }));

        const prompt = `You are a helpful Jaipur real estate search assistant for Jaipur PrimeEstate.
User search query (may be English or Hinglish): "${query}"

Available properties JSON:
${JSON.stringify(compactList)}

Return ONLY valid JSON with this exact shape:
{
  "summary": "One brief sentence summarizing the best matches (mention if budget/corridor was an approximate match)",
  "matches": [
    { "id": 123, "reason": "Short 6-12 word reason why this property fits" }
  ]
}

Rules:
- Only use property IDs that exist in the JSON above.
- Do not invent prices, RERA numbers, or landmarks not in the JSON.
- Order matches from best fit to weaker fit (max 6 results).
- If nothing clearly matches, return an empty matches array and suggest broader terms in summary.`;

        const parsed = await callGeminiJson(prompt, apiKey);
        const validIds = new Set(list.map((p) => p.id));
        const safeMatches = Array.isArray(parsed?.matches)
          ? parsed.matches
              .filter((m: { id?: unknown }) => typeof m?.id === 'number' && validIds.has(m.id))
              .slice(0, 6)
              .map((m: { id: number; reason?: unknown }) => ({
                id: m.id,
                reason: String(m.reason || 'Fits your search criteria.'),
              }))
          : [];

        return NextResponse.json({
          summary: String(parsed?.summary || `Found ${safeMatches.length} matching properties.`),
          matches: safeMatches,
          poweredBy: 'ai',
        });
      } catch {
        return NextResponse.json(keywordFallback(query, list));
      }
    }

    // ADMIN-ONLY MODES
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user || userData.user.email !== ADMIN_EMAIL) {
      return NextResponse.json({ error: 'Unauthorized. Sign in as admin first.' }, { status: 401 });
    }

    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is not set in .env.local / Vercel Environment Variables.' },
        { status: 500 }
      );
    }

    if (mode === 'property_copy') {
      const p = body?.property || {};
      const name = String(p.name || '').trim();
      const location = String(p.location || '').trim();
      if (!name && !location) {
        return NextResponse.json(
          { error: 'Enter at least a Property Name or Location first.' },
          { status: 400 }
        );
      }

      const finalSlug = slugify(String(p.slug || name || 'jaipur-plot'));
      const propertyUrl = `${SITE_URL}/property/${finalSlug}`;

      const prompt = `You are a real estate copywriter for Jaipur PrimeEstate (managed by Mr. Kedar Kholiya, Call/WhatsApp: +91 7054133390).
Write marketing copy based ONLY on the facts supplied below. Do NOT invent RERA numbers, exact distances, guaranteed returns, or amenities not mentioned.

Property facts:
- Name: ${name || 'Not specified'}
- Type: ${p.type || 'Residential Plot'}
- Status: ${p.status || 'Available'}
- Location: ${location || 'Jaipur'}
- Price: ${p.price || 'Price on Request'}
- Plot Size: ${p.plot_size || 'Not specified'}
- Approval / Tag: ${p.tag || 'Not specified'}
- RERA Number: ${p.rera_number || 'Not specified'}
- Road Width: ${p.road_width || 'Not specified'}
- Possession: ${p.possession || 'Not specified'}
- Amenities: ${p.amenities || 'Not specified'}
- Link: ${propertyUrl}

Return ONLY valid JSON with these exact keys:
{
  "description": "Clean, trust-building 2-paragraph SEO website description (plain text, no markdown stars).",
  "whatsapp_hinglish": "Short, high-converting Hinglish WhatsApp broadcast using line breaks, key facts, site visit CTA, +91 7054133390, and ${propertyUrl}.",
  "facebook_post": "Crisp Facebook post in English with short bullet lines, site visit call-to-action, +91 7054133390, and ${propertyUrl}.",
  "instagram_caption": "Engaging Instagram caption with relevant Jaipur real estate hashtags and CTA to DM/WhatsApp +91 7054133390."
}`;

      const result = await callGeminiJson(prompt, apiKey);
      return NextResponse.json({
        description: String(result?.description || ''),
        whatsapp_hinglish: String(result?.whatsapp_hinglish || ''),
        facebook_post: String(result?.facebook_post || ''),
        instagram_caption: String(result?.instagram_caption || ''),
      });
    }

    if (mode === 'blog_post') {
      const topic = String(body?.topic || '').trim();
      const category = String(body?.category || 'Market News').trim();
      if (!topic) {
        return NextResponse.json({ error: 'Enter a blog topic first.' }, { status: 400 });
      }

      const prompt = `You are a local Jaipur real estate blog writer for Jaipur PrimeEstate (author: Mr. Kedar Kholiya).
Write a helpful, clear, SEO-friendly buyer guide or market article on this topic: "${topic}"
Category: "${category}"

Rules:
- Avoid fabricating specific dates, exact government circular numbers, or exact unverified circle rates; keep figures general unless supplied in the topic.
- Use simple, scannable plain text paragraphs with line breaks (no Markdown # headings or **bold** symbols).
- End with a soft call-to-action to verify documents and book a site visit via Jaipur PrimeEstate (+91 7054133390).

Return ONLY valid JSON with these exact keys:
{
  "title": "SEO-friendly article title",
  "category": "${category}",
  "read_time": "e.g., 4 min read",
  "excerpt": "1-2 sentence summary",
  "content": "Full 450-650 word plain-text article separated by blank lines",
  "tags": ["Jaipur", "JDA", "Real Estate"]
}`;

      const result = await callGeminiJson(prompt, apiKey);
      return NextResponse.json({
        title: String(result?.title || ''),
        category: String(result?.category || category),
        read_time: String(result?.read_time || '4 min read'),
        excerpt: String(result?.excerpt || ''),
        content: String(result?.content || ''),
        tags: Array.isArray(result?.tags) ? result.tags.map(String) : ['Jaipur', 'Real Estate'],
      });
    }

    return NextResponse.json({ error: 'Unsupported mode.' }, { status: 400 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected AI error.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
