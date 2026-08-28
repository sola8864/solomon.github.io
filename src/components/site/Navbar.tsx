'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Logo } from '@/components/ui/Logo';
import { CloseIcon, MenuIcon } from '@/components/ui/Icons';
import { cx } from '@/lib/format';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/services', label: 'Services' },
  { href: '/barbers', label: 'Team' },
  { href: '/gallery', label: 'Gallery' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export function Navbar({ shopName }: { shopName: string }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the drawer whenever the route changes.
  useEffect(() => setMenuOpen(false), [pathname]);

  // Stop the page scrolling behind the open drawer.
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <header
      className={cx(
        'fixed inset-x-0 top-0 z-50 transition-all duration-500',
        scrolled || menuOpen
          ? 'border-b border-ink-line bg-ink/95 backdrop-blur-md'
          : 'border-b border-transparent bg-gradient-to-b from-ink/80 to-transparent',
      )}
    >
      <nav className="container-page flex h-20 items-center justify-between" aria-label="Main">
        <Logo shopName={shopName} />

        <div className="hidden items-center gap-9 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="nav-link" data-active={isActive(link.href)}>
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <Link href="/booking" className="btn-primary hidden !px-6 !py-3 sm:inline-flex">
            Book Appointment
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="-mr-2 p-2 text-cream transition-colors hover:text-gold lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? <CloseIcon width={24} height={24} /> : <MenuIcon width={24} height={24} />}
          </button>
        </div>
      </nav>

      <div
        id="mobile-menu"
        hidden={!menuOpen}
        className="border-t border-ink-line bg-ink lg:hidden"
      >
        <div className="container-page flex flex-col gap-1 py-6">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cx(
                'border-b border-ink-line/60 py-4 text-sm uppercase tracking-[0.18em] transition-colors',
                isActive(link.href) ? 'text-gold' : 'text-cream-dim hover:text-cream',
              )}
            >
              {link.label}
            </Link>
          ))}
          <Link href="/booking" className="btn-primary mt-6 w-full">
            Book Appointment
          </Link>
        </div>
      </div>
    </header>
  );
}
