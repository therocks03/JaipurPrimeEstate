import { type EmailOtpType } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

function getSafeNextPath(rawNext: string | null, origin: string, host: string): string {
  const fallback = '/admin/reset-password';
  if (!rawNext) return fallback;
  try {
    const target = new URL(rawNext, origin);
    if (
      ['http:', 'https:'].includes(target.protocol) &&
      target.host === host &&
      !target.pathname.startsWith('//')
    ) {
      return `${target.pathname}${target.search}${target.hash}`;
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export async function GET(request: NextRequest) {
  const { searchParams, origin, host } = new URL(request.url);
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;
  const code = searchParams.get('code');
  const safeNext = getSafeNextPath(searchParams.get('next'), origin, host);

  // Force cookie read before PKCE verifier exchange under Next.js App Router
  const cookieStore = await cookies();
  cookieStore.getAll();

  const supabase = await createClient();

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash: tokenHash,
    });
    if (!error) {
      return NextResponse.redirect(new URL(safeNext, origin));
    }
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(safeNext, origin));
    }
  }

  return NextResponse.redirect(
    new URL('/admin/reset-password?error=invalid_link', origin)
  );
}