'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { LogoMark } from '@/components/ui/Logo';
import {
  CalendarIcon,
  CloseIcon,
  DashboardIcon,
  ImageIcon,
  LogoutIcon,
  MailIcon,
  MenuIcon,
  QuoteIcon,
  ScissorsIcon,
  SettingsIcon,
  ClockIcon,
  UserIcon,
} from '@/components/ui/Icons';
import { createClient } from '@/lib/supabase/client';
import { cx } from '@/lib/format';

const LINKS = [
  { href: '/admin', label: 'Dashboard', Icon: DashboardIcon, exact: true },
  { href: '/admin/appointments', label: 'Appointments', Icon: CalendarIcon },
  { href: '/admin/services', label: 'Services', Icon: ScissorsIcon },
  { href: '/admin/barbers', label: 'Barbers', Icon: UserIcon },
  { href: '/admin/hours', label: 'Hours & Time Off', Icon: ClockIcon },
  { href: '/admin/gallery', label: 'Gallery', Icon: ImageIcon },
  { href: '/admin/testimonials', label: 'Reviews', Icon: QuoteIcon },
  { href: '/admin/messages', label: 'Messages', Icon: MailIcon },
  { href: '/admin/settings', label: 'Shop Settings', Icon: SettingsIcon },
];

export function AdminNav({
  shopName,
  adminName,
  demoMode,
}: {
  shopName: string;
  adminName: string;
  demoMode: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  async function signOut() {
    if (demoMode) {
      await fetch('/api/admin/session', { method: 'DELETE' });
    } else {
      await createClient()?.auth.signOut();
    }
    router.replace('/admin/login');
    router.refresh();
  }

  const nav = (
    <nav className="flex h-full flex-col" aria-label="Admin">
      <div className="flex items-center gap-3 border-b border-ink-line px-6 py-5">
        <LogoMark className="h-8 w-8 shrink-0 text-gold" />
        <div className="min-w-0">
          <p className="truncate font-display text-[15px] text-cream">{shopName}</p>
          <p className="text-[10px] uppercase tracking-[0.2em] text-gold">Admin</p>
        </div>
      </div>

      <ul className="flex-1 space-y-1 overflow-y-auto p-4">
        {LINKS.map(({ href, label, Icon, exact }) => (
          <li key={href}>
            <Link
              href={href}
              onClick={() => setOpen(false)}
              aria-current={isActive(href, exact) ? 'page' : undefined}
              className={cx(
                'flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm transition-colors',
                isActive(href, exact)
                  ? 'bg-gold/12 text-gold'
                  : 'text-cream-dim hover:bg-ink-raised hover:text-cream',
              )}
            >
              <Icon width={17} height={17} className="shrink-0" />
              {label}
            </Link>
          </li>
        ))}
      </ul>

      <div className="border-t border-ink-line p-4">
        <p className="px-3 text-[11px] uppercase tracking-[0.16em] text-cream-dim/60">Signed in as</p>
        <p className="mt-1 truncate px-3 text-sm text-cream">{adminName}</p>
        <div className="mt-4 space-y-1">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-3 rounded-sm px-3 py-2 text-sm text-cream-dim transition-colors hover:text-gold"
          >
            View website ↗
          </Link>
          <button
            type="button"
            onClick={signOut}
            className="flex w-full items-center gap-3 rounded-sm px-3 py-2 text-sm text-cream-dim transition-colors hover:text-gold"
          >
            <LogoutIcon width={17} height={17} /> Sign out
          </button>
        </div>
      </div>
    </nav>
  );

  return (
    <>
      {/* Mobile bar */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-ink-line bg-ink px-4 py-3 lg:hidden">
        <div className="flex items-center gap-2.5">
          <LogoMark className="h-7 w-7 text-gold" />
          <span className="font-display text-sm text-cream">{shopName} Admin</span>
        </div>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="p-2 text-cream"
        >
          {open ? <MenuIcon width={22} height={22} /> : <MenuIcon width={22} height={22} />}
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-ink/80"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div className="absolute inset-y-0 left-0 w-72 border-r border-ink-line bg-ink-soft">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="absolute right-3 top-4 z-10 p-2 text-cream-dim hover:text-gold"
            >
              <CloseIcon width={20} height={20} />
            </button>
            {nav}
          </div>
        </div>
      )}

      <aside className="hidden w-64 shrink-0 border-r border-ink-line bg-ink-soft lg:sticky lg:top-0 lg:block lg:h-screen">
        {nav}
      </aside>
    </>
  );
}
