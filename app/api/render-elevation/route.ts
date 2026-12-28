import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const maxDuration = 60;

const ADMIN_EMAIL = 'admin@jaipurprimeestate.com';
const MAX_REF_BYTES = 5 * 1024 * 1024;

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
}

function isSafeHttpsUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host.endsWith('.local') ||
      host === '::1' ||
      host.startsWith('[') ||
      /^127\./.test(host) ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^169\.254\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
      /^0\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

async function fetchReferenceImage(rawUrl: string) {
  if (!rawUrl || !isSafeHttpsUrl(rawUrl)) return null;
  try {
    const res = await fetch(rawUrl, {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const rawType = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (!rawType.startsWith('image/')) return null;

    const arrayBuf = await res.arrayBuffer();
    if (arrayBuf.byteLength === 0 || arrayBuf.byteLength > MAX_REF_BYTES) return null;

    return {
      mimeType: rawType,
      data: Buffer.from(arrayBuf).toString('base64'),
    };
  } catch {
    return null;
  }
}

function extForMime(mimeType: string): string {
  if (mimeType === 'image/jpeg') return 'jpg';
  if (mimeType === 'image/webp') return 'webp';
  return 'png';
}

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user || userData.user.email !== ADMIN_EMAIL) {
      return NextResponse.json({ error: 'Unauthorized. Sign in as admin first.' }, { status: 401 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is not set in .env.local or Vercel Environment Variables.' },
        { status: 500 }
      );
    }

    const body = await req.json();
    const prop = body?.property || {};
    const name = String(prop.name || 'Jaipur Residential Plot').trim().slice(0, 120);
    const location = String(prop.location || 'Jaipur, Rajasthan').trim().slice(0, 120);
    const plotSize = String(prop.plot_size || '100-150 sq. yd.').trim().slice(0, 80);
    const roadWidth = String(prop.road_width || '30-40 ft road').trim().slice(0, 60);
    const propType = String(prop.type || 'Residential Plot').trim().slice(0, 80);
    const style = String(body?.style || 'Contemporary Duplex (G+1)').trim().slice(0, 100);
    const useSourceImage = Boolean(body?.useSourceImage);
    const sourceImageUrl = String(body?.sourceImageUrl || '').trim();

    const refImage = useSourceImage ? await fetchReferenceImage(sourceImageUrl) : null;

    const promptText = refImage
      ? `Transform this empty residential plot photo in ${location} into a photorealistic 3D architectural exterior elevation concept showing a completed ${style} home built neatly inside the plot boundaries. Preserve the surrounding street context, paved front road (${roadWidth}), plot orientation, and natural daylight. Suit Jaipur, Rajasthan climate with warm sandstone accents, recessed balconies, clean white stucco, glass railings, subtle warm architectural lighting, and modest landscaping. Designed for a ${plotSize} ${propType}. Output a clean, realistic architectural visualization with no text, no labels, no logos, and no watermark.`
      : `Create a photorealistic 3D architectural exterior elevation rendering of a ${style} residence designed for a ${plotSize} ${propType} facing a ${roadWidth} in ${location}. Suit Jaipur, Rajasthan climate with contemporary Indian design, warm stone and matte plaster facade, shaded sit-out balconies, glass railings, neat compound wall with modern gate, parked compact SUV inside setback, lush native greenery, wide clean residential street, and golden-hour sunlight. Crisp realistic architectural photography style with no text, no dimensions, no logos, and no watermark.`;

    const parts: Array<Record<string, unknown>> = [{ text: promptText }];
    if (refImage) {
      parts.push({ inlineData: { mimeType: refImage.mimeType, data: refImage.data } });
    }

    const model = process.env.GEMINI_IMAGE_MODEL || 'gemini-nano-banana-3';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

    const aiRes = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: 'user', parts }],
        generationConfig: {
          responseModalities: ['IMAGE'],
          imageConfig: {
            aspectRatio: '16:9',
            imageSize: '1K',
          },
        },
      }),
    });

    if (!aiRes.ok) {
      const errText = await aiRes.text();
      return NextResponse.json(
        {
          error: `Image generation failed (${aiRes.status}): ${errText.slice(0, 220)}. Check that your key has access to ${model} (or set GEMINI_IMAGE_MODEL=gemini-3.1-flash-lite-image).`,
        },
        { status: 502 }
      );
    }

    const data = await aiRes.json();
    const candidate = data?.candidates?.[0];
    if (candidate?.finishReason && candidate.finishReason !== 'STOP') {
      return NextResponse.json(
        { error: `Render stopped early (${candidate.finishReason}). Try another style or without reference image.` },
        { status: 502 }
      );
    }

    const responseParts: Array<{
      thought?: boolean;
      inlineData?: { mimeType?: string; data?: string };
    }> = Array.isArray(candidate?.content?.parts) ? candidate.content.parts : [];

    const imagePart = responseParts.find(
      (part) => !part.thought && typeof part?.inlineData?.data === 'string' && part.inlineData.data.length > 0
    );

    if (!imagePart?.inlineData?.data) {
      return NextResponse.json(
        { error: 'Model returned no image bytes. Try again or switch GEMINI_IMAGE_MODEL.' },
        { status: 502 }
      );
    }

    const mimeType = imagePart.inlineData.mimeType || 'image/png';
    const ext = extForMime(mimeType);
    const buffer = Buffer.from(imagePart.inlineData.data, 'base64');
    const safeName = slugify(String(prop.slug || name)) || 'jaipur-plot';
    const filePath = `renders/${Date.now()}-${safeName}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from('media')
      .upload(filePath, buffer, {
        contentType: mimeType,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: `Render created, but Supabase media upload failed: ${uploadError.message}` },
        { status: 500 }
      );
    }

    const { data: publicData } = supabase.storage.from('media').getPublicUrl(filePath);

    return NextResponse.json({
      publicUrl: publicData.publicUrl,
      mimeType,
      model,
      usedReferenceImage: Boolean(refImage),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected render error.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}