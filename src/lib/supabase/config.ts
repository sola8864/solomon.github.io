/**
 * Supabase is optional. With no credentials the app runs in demo mode: reads
 * come from `src/lib/seed-data.ts` and bookings are held in memory for the life
 * of the server process. Fill in `.env.local` to switch to the real database.
 */
export const SUPABASE_URL = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').trim();
export const SUPABASE_ANON_KEY = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '').trim();

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export function serviceRoleKey(): string {
  return (process.env.SUPABASE_SERVICE_ROLE_KEY ?? '').trim();
}

export const hasServiceRole = () => Boolean(serviceRoleKey());
