import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader } from '@/components/site/PageHeader';
import { Reveal } from '@/components/ui/Reveal';
import { ClockIcon } from '@/components/ui/Icons';
import { getMenu } from '@/lib/data/services';
import { getSettings } from '@/lib/data/settings';
import { formatPrice } from '@/lib/format';
import { formatDuration } from '@/lib/time';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Services & Prices',
  description:
    'The full Abel Barbershop menu — haircuts, skin fades, beard grooming, hot towel shaves, kids cuts and colour, with prices and appointment lengths.',
  openGraph: {
    title: 'Services & Prices · Abel Barbershop',
    description: 'Haircuts, beard grooming, traditional shaves and combos. Full price list.',
  },
};

export default async function ServicesPage() {
  const [menu, settings] = await Promise.all([getMenu(), getSettings()]);

  return (
    <>
      <PageHeader
        eyebrow="The Menu"
        title="Services & Prices"
        description="Every appointment includes a consultation, a hot towel finish and styling. Prices are the same for every barber in the shop."
      />

      <section className="py-20 lg:py-28">
        <div className="container-page">
          {menu.length === 0 ? (
            <p className="py-16 text-center text-cream-dim">
              The menu is being updated. Please call us to book in the meantime.
            </p>
          ) : (
            <div className="space-y-20 lg:space-y-24">
              {menu.map((category) => (
                <Reveal key={category.id} as="section">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <h2 className="heading-lg text-[28px] sm:text-[32px]">{category.name}</h2>
                      {category.description && (
                        <p className="mt-2 text-sm text-cream-dim">{category.description}</p>
                      )}
                    </div>
                    <span className="text-[11px] uppercase tracking-[0.24em] text-gold/70">
                      {category.services.length}{' '}
                      {category.services.length === 1 ? 'service' : 'services'}
                    </span>
                  </div>

                  <hr className="rule-gold mt-6" />

                  <ul className="mt-2 divide-y divide-ink-line">
                    {category.services.map((service) => (
                      <li key={service.id}>
                        <Link
                          href={`/booking?service=${service.id}`}
                          className="group flex flex-col gap-3 py-7 transition-colors sm:flex-row sm:items-baseline sm:gap-8"
                        >
                          <div className="flex-1">
                            <h3 className="font-display text-xl text-cream transition-colors group-hover:text-gold">
                              {service.name}
                            </h3>
                            {service.description && (
                              <p className="body-text mt-2 max-w-xl text-sm">{service.description}</p>
                            )}
                            <p className="mt-3 flex items-center gap-2 text-[12px] uppercase tracking-[0.16em] text-cream-dim/70">
                              <ClockIcon width={14} height={14} className="text-gold/70" />
                              {formatDuration(service.duration_minutes)}
                            </p>
                          </div>

                          {/* Leader dots tie the name to its price on wide screens. */}
                          <span
                            className="hidden flex-1 translate-y-[-4px] border-b border-dotted border-ink-line sm:block"
                            aria-hidden="true"
                          />

                          <span className="shrink-0 font-display text-2xl text-gold">
                            {formatPrice(service.price_cents, settings.currency_symbol)}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              ))}
            </div>
          )}

          <Reveal className="mt-24 rounded-sm border border-ink-line bg-ink-soft p-10 text-center lg:p-14">
            <p className="eyebrow">Book online</p>
            <h2 className="heading-lg mt-4 text-[28px]">Pick a service and a time that suits you</h2>
            <p className="body-text mx-auto mt-5 max-w-lg">
              Choose more than one service and we will set aside the time for all of them in a single
              appointment.
            </p>
            <Link href="/booking" className="btn-primary mt-9">
              Book Appointment
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
