import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { User } from '@supabase/supabase-js';
import { createServerSupabase } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';

export const DEMO_SESSION_COOKIE = 'abel_demo_admin';

export function demoAdminPassword(): string {
  return (process.env.DEMO_ADMIN_PASSWORD ?? '').trim() || 'abel-demo';
}

export interface AdminSession {
  email: string;
  name: string;
  /** True when signed in against the demo passphrase rather than Supabase Auth. */
  isDemo: boolean;
  user: User | null;
}

/**
 * Resolves the current admin, or null. Supabase Auth is the real gate; when
 * Supabase is not configured the panel falls back to a single passphrase so it
 * is still never publicly reachable.
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  if (!isSupabaseConfigured) {
    const cookieStore = await cookies();
    const token = cookieStore.get(DEMO_SESSION_COOKIE)?.value;
    if (token !== demoAdminPassword()) return null;
    return { email: 'demo@abelbarbershop.com', name: 'Demo Admin', isDemo: true, user: null };
  }

  const supabase = await createServerSupabase();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  // Being signed in is not enough — the account has to be on the allow-list.
  const { data: adminRow } = await supabase
    .from('admin_users')
    .select('email, full_name')
    .eq('user_id', user.id)
    .maybeSingle();

  if (!adminRow) return null;

  const row = adminRow as { email: string; full_name: string | null };
  return {
    email: row.email || user.email || '',
    name: row.full_name || user.email?.split('@')[0] || 'Admin',
    isDemo: false,
    user,
  };
}

/** Use at the top of every admin page and server action. */
export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect('/admin/login');
  return session;
}
