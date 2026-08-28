import type { Metadata } from 'next';
import { PageHeader } from '@/components/site/PageHeader';
import { ContactForm } from '@/components/site/ContactForm';
import { SocialLinks } from '@/components/site/SocialLinks';
import { Reveal } from '@/components/ui/Reveal';
import { MailIcon, PhoneIcon, PinIcon } from '@/components/ui/Icons';
import { getSettings } from '@/lib/data/settings';
import { getWorkingHours } from '@/lib/data/availability';
import { DAY_NAMES, formatTime12h } from '@/lib/time';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Contact & Directions',
  description:
    'Find Abel Barbershop — address, map, phone number, email and opening hours. Send us a message and we will reply within a working day.',
  openGraph: {
    title: 'Contact · Abel Barbershop',
    description: 'Address, map, opening hours and how to reach the shop.',
  },
};

export default async function ContactPage() {
  const [settings, hours] = await Promise.all([getSettings(), getWorkingHours()]);

  const orderedHours = [...hours].sort(
    (a, b) => ((a.day_of_week + 6) % 7) - ((b.day_of_week + 6) % 7),
  );

  const addressLines = [
    settings.address_line1,
    settings.address_line2,
    settings.city,
    settings.postcode,
    settings.country,
  ].filter(Boolean);

  return (
    <>
      <PageHeader
        eyebrow="Get in touch"
        title="Find the shop"
        description="We are easiest to reach by phone during opening hours. For anything else, drop us a message."
      />

      <section className="py-20 lg:py-28">
        <div className="container-page grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <Reveal className="space-y-10">
            <div>
              <h2 className="eyebrow mb-5">Visit</h2>
              <ul className="space-y-5 text-[15px]">
                {addressLines.length > 0 && (
                  <li className="flex gap-4">
                    <PinIcon className="mt-0.5 shrink-0 text-gold" width={19} height={19} />
                    <address className="not-italic leading-relaxed text-cream">
                      {addressLines.map((line) => (
                        <span key={line} className="block">
                          {line}
                        </span>
                      ))}
                    </address>
                  </li>
                )}
                {settings.phone && (
                  <li className="flex gap-4">
                    <PhoneIcon className="mt-0.5 shrink-0 text-gold" width={19} height={19} />
                    <a
                      href={`tel:${settings.phone.replace(/\s/g, '')}`}
                      className="text-cream transition-colors hover:text-gold"
                    >
                      {settings.phone}
                    </a>
                  </li>
                )}
                {settings.email && (
                  <li className="flex gap-4">
                    <MailIcon className="mt-0.5 shrink-0 text-gold" width={19} height={19} />
                    <a
                      href={`mailto:${settings.email}`}
                      className="break-all text-cream transition-colors hover:text-gold"
                    >
                      {settings.email}
                    </a>
                  </li>
                )}
              </ul>
            </div>

            <div>
              <h2 className="eyebrow mb-5">Opening hours</h2>
              <ul className="divide-y divide-ink-line text-sm">
                {orderedHours.map((day) => (
                  <li key={day.day_of_week} className="flex justify-between gap-4 py-3">
                    <span className="text-cream-dim">{DAY_NAMES[day.day_of_week]}</span>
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
              <h2 className="eyebrow mb-5">Follow</h2>
              <SocialLinks settings={settings} />
            </div>
          </Reveal>

          <Reveal delay={120}>
            <ContactForm />
          </Reveal>
        </div>
      </section>

      {settings.maps_embed_url && (
        <section aria-label="Map" className="border-t border-ink-line">
          <iframe
            src={settings.maps_embed_url}
            title={`Map showing the location of ${settings.shop_name}`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-[420px] w-full grayscale-[0.4] contrast-[1.1]"
          />
        </section>
      )}
    </>
  );
}
