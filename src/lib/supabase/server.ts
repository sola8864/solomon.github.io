import { cookies } from 'next/headers';
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_ANON_KEY, SUPABASE_URL, isSupabaseConfigured, serviceRoleKey } from './config';

/**
 * Request-scoped client that carries the signed-in user's session, so every
 * query runs under row level security.
 */
export async function createServerSupabase(): Promise<SupabaseClient | null> {
  if (!isSupabaseConfigured) return null;
  const cookieStore = await cookies();

  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (cookiesToSet: Array<{ name: string; value: string; options?: CookieOptions }>) => {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Called from a Server Component: the middleware refreshes the session
          // instead, so this is safe to ignore.
        }
      },
    },
  });
}

/**
 * Service-role client. Bypasses row level security, so it must only ever be
 * used on the server — booking writes and contact form submissions.
 */
export function createAdminSupabase(): SupabaseClient | null {
  const key = serviceRoleKey();
  if (!isSupabaseConfigured || !key) return null;

  return createServerClient(SUPABASE_URL, key, {
    cookies: { getAll: () => [], setAll: () => {} },
  });
}

/**
 * Preferred client for server-side reads of public content: the service role
 * when available, otherwise the anon session client.
 */
export async function createReadClient(): Promise<SupabaseClient | null> {
  return createAdminSupabase() ?? (await createServerSupabase());
}
