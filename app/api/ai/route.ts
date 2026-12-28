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
    .replace(/^-|-$/g, '');
}

function cleanJsonText(raw: string) {
  return raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/g, '')
    .trim();
}

async function callGeminiJson(prompt: string, apiKey: string) {
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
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
    'in', 'on', 'at', 'of', 'best', 'find', 'budget', 'lakh', 'lakhs',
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
          : 'Active listing in Jaipur',
    })),
    summary:
      ranked.length > 0
        ? `Showing ${ranked.length} matching listing${ranked.length === 1 ? '' : 's'}. Confirm exact pricing on WhatsApp.`
        : 'No close keyword matches found—try Tonk Road, JDA, 40ft, or Immediate.',
    poweredBy: 'keyword' as const,
  };
}

function advisorFallback(message: string, properties: PropertySummary[]) {
  const q = message.toLowerCase();
  const is90b = q.includes('90b') || q.includes('90-b') || q.includes('90a');
  const isRera = q.includes('rera');
  const isLoan = q.includes('loan') || q.includes('emi') || q.includes('bank');

  const kw = keywordFallback(message, properties);
  const suggestedIds = kw.matches.slice(0, 3).map((m) => m.id);

  if (is90b) {
    return {
      reply:
        '90B / 90A conversion refers to legally converting agricultural land for non-agricultural (residential/commercial) use in Rajasthan before layout approval and patta issuance. Before booking any plot, always ask for the approved layout map, JDA patta / conversion order, and title chain—or message Mr. Kedar Kholiya on WhatsApp (+91 7054133390) to review documents during a site visit.',
      suggestedIds: [],
      poweredBy: 'assistant' as const,
    };
  }
  if (isRera) {
    return {
      reply:
        'You can verify any Rajasthan township project directly on the official RERA Rajasthan portal using the project registration number or promoter name. Check project approval dates, layout map, and completion timeline. Share any listing name with us on WhatsApp (+91 7054133390) and we will share available verification docs.',
      suggestedIds: suggestedIds,
      poweredBy: 'assistant' as const,
    };
  }
  if (isLoan) {
    return {
      reply:
        'For JDA-approved residential plots, banks and HFCs typically finance roughly 60%–75% of the agreement value depending on applicant eligibility and bank valuation (verify current terms directly with your lender). Common documents include KYC, income proof/ITR, JDA patta, approved map, and chain of title. Try the interactive EMI & Stamp Duty Calculator on this page for an indicative estimate.',
      suggestedIds: suggestedIds,
      poweredBy: 'assistant' as const,
    };
  }

  return {
    reply:
      suggestedIds.length > 0
        ? `I found ${suggestedIds.length} active listing${suggestedIds.length === 1 ? '' : 's'} related to your query below. Click any card for full specs, or WhatsApp +91 7054133390 to check current availability and book a direct site visit with Mr. Kedar Kholiya.`
        : 'I can help you explore active JDA & RERA approved plots across Jaipur, explain 90B/RERA verification, or estimate plot loan costs. Tell me your preferred corridor (e.g., Tonk Road, Ajmer Road, Ring Road) and rough budget—or connect directly on WhatsApp (+91 7054133390).',
    suggestedIds,
    poweredBy: 'assistant' as const,
  };
}

function plotConceptFallback(plotSize: string, roadWidth: string, location: string) {
  const sizeLabel = plotSize || 'residential plot';
  const roadLabel = roadWidth || 'front access road';
  return [
    {
      title: 'Contemporary Duplex Residence',
      style: 'Modern Minimalist (G + 1)',
      layout: `Stilt or front setback parking off the ${roadLabel}, spacious living-dining lounge on the ground floor, modular kitchen, and 3–4 bedrooms upstairs with a sunlit terrace balcony.`,
      vastu_note: 'Keep the kitchen toward the south-east and primary entry aligned with north or east where plot facing allows.',
      ideal_for: `Families building a primary home on this ${sizeLabel} in ${location || 'Jaipur'}.`,
    },
    {
      title: 'Courtyard Villa with Open Terrace',
      style: 'Jaipur Modern Courtyard',
      layout: 'Cross-ventilated central lightwell tailored for Jaipur summers, ground-floor master suite plus elderly-friendly living room, and shaded rooftop pergola for evenings.',
      vastu_note: 'Keep the center (Brahmasthan) bright and uncluttered with natural airflow.',
      ideal_for: 'Long-term living prioritizing natural cooling, greenery, and low maintenance.',
    },
    {
      title: 'Dual-Unit Rental-Ready Plan',
      style: 'Smart Yield (Independent Floors)',
      layout: 'Independent ground and first floor 2BHK units with separate staircase access, maximizing privacy and flexible personal-use-plus-rental options (verify local JDA bylaws before construction).',
      vastu_note: 'External stairs on the south or west side preserve clean front setbacks.',
      ideal_for: 'Buyers balancing end-use residence with future rental income potential.',
    },
  ];
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const mode = String(body?.mode || '');
    const apiKey = process.env.GEMINI_API_KEY;
    const supabase = await createClient();

    // 1. PUBLIC: Smart Property Search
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

        const prompt = `You are a Jaipur real estate search engine for Jaipur PrimeEstate.
User search query (may be English or Hinglish): "${query}"

Available properties JSON:
${JSON.stringify(compactList)}

Return ONLY valid JSON:
{
  "summary": "One brief sentence summarizing the matches (note if budget/corridor was an approximate fit).",
  "matches": [
    { "id": 123, "reason": "Short 6-12 word reason this plot fits" }
  ]
}

Rules:
- Only return numeric IDs that exist in the JSON above.
- Never invent prices, RERA numbers, or landmarks not in the JSON.
- Rank best fits first (max 6).
- If nothing clearly matches, return an empty matches array and suggest broader keywords.`;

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

    // 2. PUBLIC: 24/7 Hinglish AI Property & JDA/RERA Concierge
    if (mode === 'advisor_chat') {
      const message = String(body?.message || '').trim().slice(0, 500);
      if (!message) {
        return NextResponse.json({ error: 'Message is required.' }, { status: 400 });
      }

      const { data: properties } = await supabase
        .from('properties')
        .select('id, slug, name, type, status, price, plot_size, location, tag, rera_number, road_width, possession, amenities, description')
        .neq('status', 'Sold')
        .order('created_at', { ascending: false });

      const list = (properties || []) as PropertySummary[];

      if (!apiKey) {
        return NextResponse.json(advisorFallback(message, list));
      }

      try {
        const compactList = list.slice(0, 20).map((p) => ({
          id: p.id,
          name: p.name,
          location: p.location,
          price: p.price,
          plot_size: p.plot_size,
          tag: p.tag,
          rera_number: p.rera_number,
          road_width: p.road_width,
          possession: p.possession,
        }));

        const prompt = `You are the 24/7 AI Property Advisor for Jaipur PrimeEstate (managed by Mr. Kedar Kholiya, Call/WhatsApp: +91 7054133390).
Respond concisely in the SAME language style as the user (English, Hindi in Roman script / Hinglish, or mixed).
Keep replies helpful, transparent, and under 110 words.

Live properties JSON:
${JSON.stringify(compactList)}

User message: "${message}"

Rules:
- Only cite properties, prices, and RERA numbers explicitly present in the JSON above.
- Never promise guaranteed ROI or legal advice; advise confirming documents/rates with official JDA/RERA records and Mr. Kedar Kholiya.
- Gently invite the buyer to book a site visit or message +91 7054133390 when ready.

Return ONLY valid JSON:
{
  "reply": "Direct, practical answer in 2-4 sentences",
  "suggestedIds": [1, 2]
}`;

        const parsed = await callGeminiJson(prompt, apiKey);
        const validIds = new Set(list.map((p) => p.id));
        const suggestedIds = Array.isArray(parsed?.suggestedIds)
          ? parsed.suggestedIds
              .filter((id: unknown) => typeof id === 'number' && validIds.has(id))
              .slice(0, 3)
          : [];

        return NextResponse.json({
          reply: String(parsed?.reply || 'Happy to help! Reach us on +91 7054133390 for site visits.'),
          suggestedIds,
          poweredBy: 'ai',
        });
      } catch {
        return NextResponse.json(advisorFallback(message, list));
      }
    }

    // 3. PUBLIC: AI Plot-to-Home Architectural Concepts
    if (mode === 'plot_concepts') {
      const p = body?.property || {};
      const name = String(p.name || 'Plot').slice(0, 120);
      const plotSize = String(p.plot_size || '').slice(0, 80);
      const roadWidth = String(p.road_width || '').slice(0, 60);
      const location = String(p.location || 'Jaipur').slice(0, 120);
      const propType = String(p.type || 'Residential Plot').slice(0, 80);

      if (!apiKey) {
        return NextResponse.json({
          concepts: plotConceptFallback(plotSize, roadWidth, location),
          poweredBy: 'blueprint',
        });
      }

      try {
        const prompt = `You are a residential architectural planner familiar with Jaipur climate and plot layouts.
Suggest exactly 3 practical home-building concepts for this listing:
- Project: ${name}
- Location: ${location}
- Type: ${propType}
- Plot Size: ${plotSize || 'Standard residential plot'}
- Road Width: ${roadWidth || 'Not specified'}

Note: Remind users in layouts to confirm setbacks/FAR with JDA bylaws and an architect. Do NOT promise exact construction budgets.
Return ONLY valid JSON:
{
  "concepts": [
    {
      "title": "Short concept title",
      "style": "e.g., Contemporary Duplex (G + 1)",
      "layout": "2-sentence functional space distribution",
      "vastu_note": "1-sentence practical orientation/airflow note",
      "ideal_for": "1-sentence buyer profile"
    }
  ]
}`;

        const parsed = await callGeminiJson(prompt, apiKey);
        const concepts = Array.isArray(parsed?.concepts) && parsed.concepts.length > 0
          ? parsed.concepts.slice(0, 3).map((c: Record<string, unknown>) => ({
              title: String(c.title || 'Home Concept'),
              style: String(c.style || 'Modern Residential'),
              layout: String(c.layout || ''),
              vastu_note: String(c.vastu_note || ''),
              ideal_for: String(c.ideal_for || ''),
            }))
          : plotConceptFallback(plotSize, roadWidth, location);

        return NextResponse.json({ concepts, poweredBy: 'ai' });
      } catch {
        return NextResponse.json({
          concepts: plotConceptFallback(plotSize, roadWidth, location),
          poweredBy: 'blueprint',
        });
      }
    }

    // ADMIN-ONLY MODES
    const { data: userData } = await supabase.auth.getUser();
    if (!userData.user || userData.user.email !== ADMIN_EMAIL) {
      return NextResponse.json({ error: 'Unauthorized. Sign in as admin first.' }, { status: 401 });
    }

    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is not set in .env.local or Vercel Environment Variables.' },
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
Write marketing copy based ONLY on the facts below. Do NOT invent RERA numbers, distances, guaranteed returns, or unmentioned amenities.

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

Return ONLY valid JSON:
{
  "description": "Clean, trust-building 2-paragraph SEO website description (plain text, no markdown stars).",
  "whatsapp_hinglish": "High-converting Hinglish WhatsApp broadcast using line breaks, key facts, site visit CTA, +91 7054133390, and ${propertyUrl}.",
  "facebook_post": "Crisp Facebook post in English with short lines, site visit call-to-action, +91 7054133390, and ${propertyUrl}.",
  "instagram_caption": "Engaging Instagram caption with Jaipur real estate hashtags and CTA to DM/WhatsApp +91 7054133390."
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
- Avoid fabricating specific dates, circular numbers, or unverified circle rates; keep figures general unless given in the topic.
- Plain text paragraphs separated by blank lines (no Markdown # headings or **bold** symbols).
- End with a soft CTA to verify documents and book a site visit via Jaipur PrimeEstate (+91 7054133390).

Return ONLY valid JSON:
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