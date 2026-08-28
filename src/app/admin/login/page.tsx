import type { Metadata } from 'next';
import Link from 'next/link';
import { LoginForm } from '@/components/admin/LoginForm';
import { LogoMark } from '@/components/ui/Logo';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { getSettings } from '@/lib/data/settings';

export const metadata: Metadata = {
  title: 'Staff Login',
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const settings = await getSettings();

  return (
    <main className="flex min-h-screen items-center justify-center bg-ink px-6 py-16">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center text-center">
          <LogoMark className="h-12 w-12 text-gold" />
          <h1 className="heading-md mt-6 text-xl">{settings.shop_name}</h1>
          <p className="mt-2 text-[11px] uppercase tracking-[0.24em] text-gold">Staff Area</p>
        </div>

        <div className="card mt-10 p-8">
          <LoginForm demoMode={!isSupabaseConfigured} />
        </div>

        <p className="mt-8 text-center text-[12px] text-cream-dim/60">
          <Link href="/" className="transition-colors hover:text-gold">
            ← Back to the website
          </Link>
        </p>
      </div>
    </main>
  );
}
