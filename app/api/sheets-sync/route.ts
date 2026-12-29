import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

const ADMIN_EMAIL = 'admin@jaipurprimeestate.com';

function sanitizeCell(val: unknown): string {
  const s = String(val ?? '').replace(/\r?\n/g, ' ').trim();
  return /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
}

function isAllowedSheetsWebhook(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' && parsed.hostname === 'script.google.com';
  } catch {
    return false;
  }
}

export async function POST() {
  try {
    const supabase = await createClient();
    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user || userData.user.email !== ADMIN_EMAIL) {
      return NextResponse.json(
        { error: 'Unauthorized. Sign in as admin first.' },
        { status: 401 }
      );
    }

    const webhookUrl = (process.env.GOOGLE_SHEETS_WEBHOOK_URL || '').trim();
    if (!webhookUrl) {
      return NextResponse.json(
        {
          error:
            'GOOGLE_SHEETS_WEBHOOK_URL is not configured yet in .env.local or Vercel Environment Variables.',
        },
        { status: 400 }
      );
    }

    if (!isAllowedSheetsWebhook(webhookUrl)) {
      return NextResponse.json(
        {
          error:
            'GOOGLE_SHEETS_WEBHOOK_URL must be an HTTPS Google Apps Script URL (script.google.com).',
        },
        { status: 400 }
      );
    }

    const { data: leads, error: leadsError } = await supabase
      .from('leads')
      .select(
        'id, name, phone, email, interest, message, source, status, follow_up_date, admin_notes, created_at'
      )
      .order('created_at', { ascending: true })
      .limit(500);

    if (leadsError) {
      return NextResponse.json({ error: leadsError.message }, { status: 500 });
    }

    const rows = (leads || []).map((l) => ({
      id: String(l.id),
      created_at: sanitizeCell(l.created_at),
      name: sanitizeCell(l.name),
      phone: sanitizeCell(l.phone),
      status: sanitizeCell(l.status || 'New'),
      interest: sanitizeCell(l.interest),
      source: sanitizeCell(l.source || 'website'),
      follow_up_date: sanitizeCell(l.follow_up_date),
      message: sanitizeCell(l.message),
      admin_notes: sanitizeCell(l.admin_notes),
    }));

    if (rows.length === 0) {
      return NextResponse.json({ added: 0, skipped: 0, total: 0 });
    }

    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      redirect: 'follow',
      signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        secret: process.env.GOOGLE_SHEETS_SECRET || '',
        rows,
      }),
    });

    const rawText = await res.text();
    if (!res.ok) {
      return NextResponse.json(
        { error: `Apps Script error (${res.status}): ${rawText.slice(0, 180)}` },
        { status: 502 }
      );
    }

    try {
      const parsed = JSON.parse(rawText);
      if (parsed && parsed.ok === false) {
        return NextResponse.json(
          { error: String(parsed.error || 'Google Sheets script rejected request.') },
          { status: 502 }
        );
      }
      return NextResponse.json({
        added: Number(parsed?.added ?? 0),
        skipped: Number(parsed?.skipped ?? 0),
        total: rows.length,
      });
    } catch {
      return NextResponse.json({
        added: rows.length,
        skipped: 0,
        total: rows.length,
      });
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected sync error.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}