import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

const SITE_URL = 'https://www.jaipurprimeestate.com';
const DEFAULT_ADMIN_PHONE = '917054133390';

interface PropertyRow {
  id: number;
  slug: string;
  name: string;
  type: string | null;
  price: string | null;
  plot_size: string | null;
  location: string | null;
  tag: string | null;
  rera_number: string | null;
  road_width: string | null;
  possession: string | null;
  amenities: string[] | null;
  image_url: string | null;
  description: string | null;
}

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
}

interface SessionRow {
  phone: string;
  profile_name: string | null;
  budget: string | null;
  corridor: string | null;
  timeline: string | null;
  visit_slot: string | null;
  lead_id: string | null;
  handoff_sent: boolean;
  last_message_id: string | null;
  history: ChatTurn[] | null;
}

interface AiExtracted {
  budget: string | null;
  corridor: string | null;
  timeline: string | null;
  visit_slot: string | null;
}

interface AiDecision {
  reply: string;
  extracted: AiExtracted;
  matchedIds: number[];
  readyForHandoff: boolean;
  handoffSummary: string;
}

interface IncomingWaMessage {
  id?: string;
  from?: string;
  type?: string;
  text?: { body?: string };
  interactive?: {
    button_reply?: { title?: string };
    list_reply?: { title?: string };
  };
}

interface IncomingWaContact {
  wa_id?: string;
  profile?: { name?: string };
}

function cleanJsonText(raw: string) {
  return raw
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/g, '')
    .trim();
}

function verifySignature(rawBody: string, headerValue: string | null, appSecret: string) {
  if (!headerValue || !headerValue.startsWith('sha256=')) return false;
  try {
    const providedHex = headerValue.slice('sha256='.length).trim();
    const expectedHex = crypto
      .createHmac('sha256', appSecret)
      .update(rawBody, 'utf8')
      .digest('hex');

    const a = Buffer.from(providedHex, 'hex');
    const b = Buffer.from(expectedHex, 'hex');
    if (a.length !== b.length || a.length === 0) return false;
    return crypto.timingSafeEqual(a, b);
  } catch {
    return false;
  }
}

async function callGeminiJson(prompt: string, apiKey: string) {
  const model = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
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
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini error (${response.status}): ${errText.slice(0, 180)}`);
  }

  const data = await response.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!rawText || typeof rawText !== 'string') {
    throw new Error('Empty AI response.');
  }

  return JSON.parse(cleanJsonText(rawText));
}

function fallbackDecision(
  userText: string,
  session: SessionRow | null,
  properties: PropertyRow[],
  profileName: string
): AiDecision {
  const q = userText.toLowerCase();
  const stopWords = new Set([
    'the', 'and', 'for', 'plot', 'plots', 'jaipur', 'hai', 'kya', 'tak',
    'near', 'under', 'with', 'chahiye', 'mujhe', 'hello', 'hi', 'namaste',
  ]);
  const terms = q
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2 && !stopWords.has(t));

  const matched = properties
    .map((p) => {
      const hay = [p.name, p.location, p.tag, p.price, p.plot_size, p.type, p.road_width]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      const score = terms.filter((t) => hay.includes(t)).length;
      return { p, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
    .map((item) => item.p.id);

  const wantsVisit = q.includes('visit') || q.includes('call') || q.includes('site') || q.includes('book');
  const reply = wantsVisit
    ? 'Zaroor! Site visit schedule karne ke liye apna preferred day/time batayein—Mr. Kedar Kholiya (+91 7054133390) directly connect karenge.'
    : 'Namaste! Main Jaipur PrimeEstate ka AI assistant hoon. Best JDA/RERA plots share karne ke liye bas 3 cheezein batayein:\n1. Approx Budget?\n2. Preferred Corridor (Tonk Road, Ajmer Road, Ring Road, Kota/Bhilwara Highway)?\n3. Buying Timeline?';

  return {
    reply,
    extracted: {
      budget: session?.budget || null,
      corridor: session?.corridor || null,
      timeline: session?.timeline || null,
      visit_slot: wantsVisit ? userText.slice(0, 100) : session?.visit_slot || null,
    },
    matchedIds: matched,
    readyForHandoff: wantsVisit,
    handoffSummary: [
      `Hot Lead: ${profileName || 'WhatsApp Buyer'}`,
      `Need: ${session?.corridor || 'Jaipur Plot'} | Budget: ${session?.budget || 'TBD'}`,
      `Next: Asked about "${userText.slice(0, 70)}"`,
    ].join('\n'),
  };
}

function cleanStr(val: unknown): string | null {
  if (typeof val !== 'string') return null;
  const trimmed = val.trim();
  if (!trimmed || trimmed.toLowerCase() === 'null' || trimmed.toLowerCase() === 'none') {
    return null;
  }
  return trimmed.slice(0, 140);
}

async function generateDecision(
  userText: string,
  session: SessionRow | null,
  properties: PropertyRow[],
  profileName: string,
  history: ChatTurn[]
): Promise<AiDecision> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return fallbackDecision(userText, session, properties, profileName);
  }

  try {
    const compactProps = properties.slice(0, 20).map((p) => ({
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

    const known = {
      budget: session?.budget || null,
      corridor: session?.corridor || null,
      timeline: session?.timeline || null,
      visit_slot: session?.visit_slot || null,
    };

    const prompt = `You are the 24/7 WhatsApp AI Assistant for Jaipur PrimeEstate (managed by Mr. Kedar Kholiya, +91 7054133390).
Respond in the SAME language style as the buyer (English, Hindi in Roman script / Hinglish, or mixed).
Keep replies warm, concise, mobile-friendly (under 85 words, short lines).

Buyer profile name: ${profileName || 'Guest'}
Already collected info: ${JSON.stringify(known)}
Recent chat history: ${JSON.stringify(history.slice(-6))}
Latest buyer message: "${userText}"

Live properties JSON:
${JSON.stringify(compactProps)}

Goals:
1. Answer any plot, corridor, JDA/RERA, 90B, or loan question clearly using ONLY facts present in the JSON above. Never invent prices, RERA numbers, distances, or guaranteed ROI.
2. Gently qualify missing fields among: Budget, Preferred Corridor (e.g., Tonk Road, Ajmer Road/SEZ, Ring Road, Kota/Bhilwara Highway), and Buying Timeline (ask 1-2 missing items naturally, never robotic).
3. If buyer asks for matching options or their criteria match live listings, include up to 2 best numeric property IDs in "matchedIds" (their full cards will be sent automatically right after your reply).
4. Set "readyForHandoff": true ONLY when the buyer asks for a call/site visit OR all 3 core fields (budget, corridor, timeline) are now known.
5. Write "handoffSummary" as exactly 3 short plain-text lines for Mr. Kedar Kholiya (Line 1: Buyer & intent, Line 2: Budget/Corridor/Timeline/Plots, Line 3: Visit slot or next action).

Return ONLY valid JSON:
{
  "reply": "Short WhatsApp reply text",
  "extracted": {
    "budget": "string or null",
    "corridor": "string or null",
    "timeline": "string or null",
    "visit_slot": "string or null"
  },
  "matchedIds": [1],
  "readyForHandoff": false,
  "handoffSummary": "Line 1\\nLine 2\\nLine 3"
}`;

    const parsed = await callGeminiJson(prompt, apiKey);
    const validIds = new Set(properties.map((p) => p.id));
    const matchedIds = Array.isArray(parsed?.matchedIds)
      ? parsed.matchedIds
          .filter((id: unknown): id is number => typeof id === 'number' && validIds.has(id))
          .slice(0, 2)
      : [];

    const ext = parsed?.extracted || {};
    return {
      reply: String(parsed?.reply || 'Happy to help! Please share your budget and preferred Jaipur corridor.'),
      extracted: {
        budget: cleanStr(ext.budget) || session?.budget || null,
        corridor: cleanStr(ext.corridor) || session?.corridor || null,
        timeline: cleanStr(ext.timeline) || session?.timeline || null,
        visit_slot: cleanStr(ext.visit_slot) || session?.visit_slot || null,
      },
      matchedIds,
      readyForHandoff: Boolean(parsed?.readyForHandoff),
      handoffSummary: String(parsed?.handoffSummary || '').trim(),
    };
  } catch (err) {
    console.error('WhatsApp AI fallback triggered:', err);
    return fallbackDecision(userText, session, properties, profileName);
  }
}

async function sendMetaGraph(payload: Record<string, unknown>) {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const version = process.env.WHATSAPP_API_VERSION || 'v21.0';

  if (!token || !phoneId) {
    console.warn('WhatsApp outbound skipped: missing WHATSAPP_ACCESS_TOKEN or WHATSAPP_PHONE_NUMBER_ID.');
    return false;
  }

  const endpoint = `[https://graph.facebook.com/$](https://graph.facebook.com/$){encodeURIComponent(version)}/${encodeURIComponent(phoneId)}/messages`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      ...payload,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    console.error(`WhatsApp Graph API error (${res.status}):`, body.slice(0, 300));
    return false;
  }
  return true;
}

async function sendWhatsAppText(to: string, text: string) {
  return sendMetaGraph({
    to,
    type: 'text',
    text: {
      preview_url: true,
      body: text.slice(0, 4000),
    },
  });
}

async function sendPropertyCard(to: string, p: PropertyRow) {
  const link = `${SITE_URL}/property/${p.slug}`;
  const caption = [
    `*${p.name}*`,
    p.location ? `Location: ${p.location}` : '',
    p.price ? `Price: ${p.price}` : '',
    p.plot_size ? `Plot Size: ${p.plot_size}` : '',
    p.tag ? `Approval: ${p.tag}` : '',
    p.road_width ? `Road: ${p.road_width}` : '',
    `Details & Site Visit: ${link}`,
  ]
    .filter(Boolean)
    .join('\n');

  if (p.image_url && /^https:\/\//i.test(p.image_url)) {
    const sentImg = await sendMetaGraph({
      to,
      type: 'image',
      image: {
        link: p.image_url,
        caption: caption.slice(0, 1000),
      },
    });
    if (sentImg) return;
  }

  await sendWhatsAppText(to, caption);
}

// Meta Webhook Verification Handshake
export async function GET(req: Request) {
  const url = new URL(req.url);
  const mode = url.searchParams.get('hub.mode');
  const token = url.searchParams.get('hub.verify_token');
  const challenge = url.searchParams.get('hub.challenge');
  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN;

  if (mode === 'subscribe' && verifyToken && token === verifyToken && challenge) {
    return new Response(challenge, {
      status: 200,
      headers: { 'Content-Type': 'text/plain' },
    });
  }

  return NextResponse.json({ error: 'Webhook verification failed.' }, { status: 403 });
}

// Incoming WhatsApp Messages Webhook
export async function POST(req: Request) {
  try {
    const rawBody = await req.text();
    const appSecret = process.env.WHATSAPP_APP_SECRET;

    if (appSecret) {
      const signature = req.headers.get('x-hub-signature-256');
      if (!verifySignature(rawBody, signature, appSecret)) {
        return NextResponse.json({ error: 'Invalid signature.' }, { status: 401 });
      }
    }

    let payload: Record<string, unknown>;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
    }

    const entries = Array.isArray(payload?.entry) ? payload.entry : [];
    const changes = Array.isArray(entries[0]?.changes) ? entries[0].changes : [];
    const value = changes[0]?.value;
    const messages: IncomingWaMessage[] = Array.isArray(value?.messages) ? value.messages : [];
    const contacts: IncomingWaContact[] = Array.isArray(value?.contacts) ? value.contacts : [];

    if (messages.length === 0) {
      // Delivery/read status webhooks land here—acknowledge cleanly.
      return NextResponse.json({ status: 'ignored' }, { status: 200 });
    }

    const supabase = createAdminClient();
    const { data: propertiesData } = await supabase
      .from('properties')
      .select('id, slug, name, type, price, plot_size, location, tag, rera_number, road_width, possession, amenities, image_url, description')
      .neq('status', 'Sold')
      .order('created_at', { ascending: false });

    const properties = (propertiesData || []) as PropertyRow[];
    const propById = new Map(properties.map((p) => [p.id, p]));

    for (const msg of messages) {
      const from = String(msg.from || '').trim();
      const msgId = String(msg.id || '').trim();
      if (!from || !msgId) continue;

      const contact = contacts.find((c) => c.wa_id === from);
      const profileName = String(contact?.profile?.name || 'WhatsApp Buyer').trim();

      const { data: existingSession } = await supabase
        .from('whatsapp_sessions')
        .select('*')
        .eq('phone', from)
        .maybeSingle();

      const session = (existingSession as SessionRow | null) || null;
      if (session?.last_message_id === msgId) {
        continue; // Deduplicate webhook retries
      }

      const incomingText =
        msg.type === 'text'
          ? String(msg.text?.body || '').trim()
          : msg.type === 'interactive'
            ? String(
                msg.interactive?.button_reply?.title ||
                  msg.interactive?.list_reply?.title ||
                  ''
              ).trim()
            : '';

      if (!incomingText) {
        await sendWhatsAppText(
          from,
          'Namaste! Kripya apna sawal text message mein bhejein (budget, corridor ya plot size), ya call karein +91 7054133390.'
        );
        continue;
      }

      const prevHistory = Array.isArray(session?.history) ? session.history : [];
      const decision = await generateDecision(incomingText, session, properties, profileName, prevHistory);

      const nextHistory: ChatTurn[] = [
        ...prevHistory,
        { role: 'user' as const, text: incomingText.slice(0, 400) },
        { role: 'assistant' as const, text: decision.reply.slice(0, 400) },
      ].slice(-8);

      const matchedProps = decision.matchedIds
        .map((id) => propById.get(id))
        .filter((p): p is PropertyRow => Boolean(p));

      // Upsert lead into public.leads once any qualification info or visit intent is captured
      let leadId = session?.lead_id || null;
      const qualifiedSignals = [
        decision.extracted.budget,
        decision.extracted.corridor,
        decision.extracted.timeline,
        decision.extracted.visit_slot,
      ].filter(Boolean);

      if (qualifiedSignals.length > 0 || decision.readyForHandoff) {
        const interestText =
          matchedProps.length > 0
            ? matchedProps.map((p) => p.name).join(', ')
            : decision.extracted.corridor || 'Jaipur Plot Enquiry';

        const leadSummary = [
          decision.extracted.budget ? `Budget: ${decision.extracted.budget}` : '',
          decision.extracted.corridor ? `Corridor: ${decision.extracted.corridor}` : '',
          decision.extracted.timeline ? `Timeline: ${decision.extracted.timeline}` : '',
          decision.extracted.visit_slot ? `Visit: ${decision.extracted.visit_slot}` : '',
          `Last msg: ${incomingText.slice(0, 140)}`,
        ]
          .filter(Boolean)
          .join(' | ');

        if (leadId) {
          await supabase
            .from('leads')
            .update({
              name: profileName,
              interest: interestText,
              message: leadSummary,
            })
            .eq('id', leadId);
        } else {
          const { data: insertedLead } = await supabase
            .from('leads')
            .insert([
              {
                name: profileName,
                phone: from,
                email: null,
                interest: interestText,
                message: leadSummary,
                source: 'whatsapp_ai',
              },
            ])
            .select('id')
            .single();

          if (insertedLead?.id !== undefined) {
            leadId = String(insertedLead.id);
          }
        }
      }

      // Send AI reply + up to 2 matching property cards
      await sendWhatsAppText(from, decision.reply);
      for (const prop of matchedProps) {
        await sendPropertyCard(from, prop);
      }

      // Send 3-line hot-lead summary to admin once per session
      let handoffSent = Boolean(session?.handoff_sent);
      if (decision.readyForHandoff && !handoffSent) {
        const adminPhone = (process.env.ADMIN_WHATSAPP_NUMBER || DEFAULT_ADMIN_PHONE).replace(/\D/g, '');
        const summaryLines =
          decision.handoffSummary ||
          [
            `Hot Lead: ${profileName} (+${from})`,
            `Need: ${decision.extracted.corridor || 'Jaipur Plot'} | Budget: ${decision.extracted.budget || 'TBD'} | Timeline: ${decision.extracted.timeline || 'TBD'}`,
            `Next: ${decision.extracted.visit_slot || 'Ready for call / site visit'}`,
          ].join('\n');

        const alertText = `*New Hot WhatsApp Lead*\n${summaryLines}\nPhone: +${from}`;
        const sent = await sendWhatsAppText(adminPhone, alertText);
        if (sent) handoffSent = true;
      }

      await supabase.from('whatsapp_sessions').upsert(
        {
          phone: from,
          profile_name: profileName,
          budget: decision.extracted.budget,
          corridor: decision.extracted.corridor,
          timeline: decision.extracted.timeline,
          visit_slot: decision.extracted.visit_slot,
          lead_id: leadId,
          handoff_sent: handoffSent,
          last_message_id: msgId,
          history: nextHistory,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'phone' }
      );
    }

    return NextResponse.json({ status: 'ok' }, { status: 200 });
  } catch (err) {
    console.error('WhatsApp webhook error:', err);
    return NextResponse.json({ error: 'Webhook processing error.' }, { status: 500 });
  }
}