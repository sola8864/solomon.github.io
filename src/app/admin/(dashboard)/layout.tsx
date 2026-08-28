import type { Metadata } from 'next';
import { AdminNav } from '@/components/admin/AdminNav';
import { requireAdmin } from '@/lib/auth';
import { getSettings } from '@/lib/data/settings';

export const metadata: Metadata = {
  title: 'Admin',
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Redirects to /admin/login unless the visitor is on the admin allow-list.
  const [session, settings] = await Promise.all([requireAdmin(), getSettings()]);

  return (
    <div className="flex min-h-screen bg-ink">
      <AdminNav shopName={settings.shop_name} adminName={session.email} demoMode={session.isDemo} />

      <div className="min-w-0 flex-1">
        {session.isDemo && (
          <p className="border-b border-gold/25 bg-gold/8 px-6 py-2.5 text-center text-[12px] text-gold">
            Demo mode — Supabase is not configured, so changes are held in memory and reset when the
            server restarts.
          </p>
        )}
        <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:py-10">{children}</div>
      </div>
    </div>
  );
}
