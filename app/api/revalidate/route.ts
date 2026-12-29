import { NextResponse } from 'next/server';
import { revalidateTag } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

const ADMIN_EMAIL = 'admin@jaipurprimeestate.com';
const ALLOWED_TAGS = new Set(['properties', 'blogs']);

export async function POST(req: Request) {
  try {
    const supabase = await createClient();
    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user || userData.user.email !== ADMIN_EMAIL) {
      return NextResponse.json(
        { error: 'Unauthorized. Sign in as admin first.' },
        { status: 401 }
      );
    }

    let requestedTags: string[] = ['properties', 'blogs'];
    try {
      const body = await req.json();
      if (Array.isArray(body?.tags) && body.tags.length > 0) {
        const filtered = body.tags
          .map((t: unknown) => String(t).trim().toLowerCase())
          .filter((t: string) => ALLOWED_TAGS.has(t));
        if (filtered.length > 0) {
          requestedTags = Array.from(new Set(filtered));
        }
      }
    } catch {
      // Allow empty POST body to refresh all allowed public tags
    }

    for (const tag of requestedTags) {
      revalidateTag(tag, 'max');
    }

    return NextResponse.json({
      revalidated: requestedTags,
      at: new Date().toISOString(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Cache refresh failed.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}