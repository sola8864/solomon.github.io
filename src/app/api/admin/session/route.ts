import { NextResponse } from 'next/server';
import { DEMO_SESSION_COOKIE, demoAdminPassword } from '@/lib/auth';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { clientKey, rateLimit } from '@/lib/rate-limit';

/**
 * Demo-mode sign in. Only reachable when Supabase is not configured — with
 * Supabase in place, the login form talks to Supabase Auth directly.
 */
export async function POST(request: Request) {
  if (isSupabaseConfigured) {
    return NextResponse.json({ error: 'Sign in with your Supabase account.' }, { status: 400 });
  }

  if (!rateLimit(clientKey(request, 'admin-login'), 10, 10 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many attempts. Please wait a few minutes.' }, { status: 429 });
  }

  const { password } = (await request.json().catch(() => ({}))) as { password?: string };

  if (!password || password !== demoAdminPassword()) {
    return NextResponse.json({ error: 'That password is not right.' }, { status: 401 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(DEMO_SESSION_COOKIE, demoAdminPassword(), {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 8,
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(DEMO_SESSION_COOKIE);
  return response;
}
