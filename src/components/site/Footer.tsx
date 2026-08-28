import Link from 'next/link';
import { LogoMark } from '@/components/ui/Logo';
import { MailIcon, PhoneIcon, PinIcon } from '@/components/ui/Icons';
import { SocialLinks } from './SocialLinks';
import { getSettings } from '@/lib/data/settings';
import { getWorkingHours } from '@/lib/data/availability';
import { DAY_NAMES, formatTime12h } from '@/lib/time';

export async function Footer() {
  const [settings, hours] = await Promise.all([getSettings(), getWorkingHours()]);
  const year = new Date().getFullYear();

  // Start the list on Monday — nobody reads opening hours starting at Sunday.
  const orderedHours = [...hours].sort(
    (a, b) => ((a.day_of_week + 6) % 7) - ((b.day_of_week + 6) % 7),
  );

  const address = [settings.address_line1, settings.address_line2, settings.city, settings.postcode]
    .filter(Boolean)
    .join(', ');

  return (
    <footer className="border-t border-ink-line bg-ink-soft">
      <div className="container-page grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4 lg:py-20">
        <div>
          <div className="flex items-center gap-3 text-gold">
            <LogoMark className="h-10 w-10" />
            <span className="font-display text-xl text-cream">{settings.shop_name}</span>
          </div>
          <p className="body-text mt-5 max-w-xs text-sm">{settings.tagline}</p>
          <SocialLinks settings={settings} className="mt-6" />
        </div>

        <div>
          <h2 className="eyebrow mb-5">Visit</h2>
          <ul className="space-y-4 text-sm text-cream-dim">
            {address && (
              <li className="flex gap-3">
                <PinIcon className="mt-0.5 shrink-0 text-gold" width={17} height={17} />
                <address className="not-italic leading-relaxed">{address}</address>
              </li>
            )}
            {settings.phone && (
              <li className="flex gap-3">
                <PhoneIcon className="mt-0.5 shrink-0 text-gold" width={17} height={17} />
                <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="hover:text-gold">
                  {settings.phone}
                </a>
              </li>
            )}
            {settings.email && (
              <li className="flex gap-3">
                <MailIcon className="mt-0.5 shrink-0 text-gold" width={17} height={17} />
                <a href={`mailto:${settings.email}`} className="break-all hover:text-gold">
                  {settings.email}
                </a>
              </li>
            )}
          </ul>
        </div>

        <div>
          <h2 className="eyebrow mb-5">Opening Hours</h2>
          <ul className="space-y-2.5 text-sm">
            {orderedHours.map((day) => (
              <li key={day.day_of_week} className="flex justify-between gap-4 text-cream-dim">
                <span>{DAY_NAMES[day.day_of_week]}</span>
                <span className={day.is_closed ? 'text-cream-dim/50' : 'text-cream'}>
                  {day.is_closed
                    ? 'Closed'
                    : `${formatTime12h(day.opens_at)} – ${formatTime12h(day.closes_at)}`}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="eyebrow mb-5">Explore</h2>
          <ul className="space-y-2.5 text-sm text-cream-dim">
            {[
              { href: '/services', label: 'Services & Prices' },
              { href: '/booking', label: 'Book an Appointment' },
              { href: '/barbers', label: 'Meet the Team' },
              { href: '/gallery', label: 'Gallery' },
              { href: '/about', label: 'Our Story' },
              { href: '/contact', label: 'Contact & Directions' },
            ].map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition-colors hover:text-gold">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-ink-line">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-6 text-[12px] text-cream-dim/60 sm:flex-row">
          <p>
            © {year} {settings.shop_name}. All rights reserved.
          </p>
          <Link href="/admin" className="transition-colors hover:text-gold">
            Staff Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
