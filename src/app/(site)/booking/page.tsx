import type { Metadata } from 'next';
import { PageHeader } from '@/components/site/PageHeader';
import { BookingForm } from '@/components/site/BookingForm';
import { getMenu } from '@/lib/data/services';
import { getBarbers } from '@/lib/data/barbers';
import { getSettings } from '@/lib/data/settings';
import { getTimeOff, getWorkingHours } from '@/lib/data/availability';
import { addDaysISO, todayISO } from '@/lib/time';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Book an Appointment',
  description:
    'Book your chair at Abel Barbershop online. Choose your service, your barber and a time that suits you — confirmation sent straight away.',
  openGraph: {
    title: 'Book an Appointment · Abel Barbershop',
    description: 'Choose your service, barber and time. Instant confirmation.',
  },
};

interface BookingPageProps {
  searchParams: Promise<{ service?: string; barber?: string }>;
}

export default async function BookingPage({ searchParams }: BookingPageProps) {
  const params = await searchParams;

  const [menu, barbers, settings, hours, timeOff] = await Promise.all([
    getMenu(),
    getBarbers(),
    getSettings(),
    getWorkingHours(),
    getTimeOff(),
  ]);

  const minDate = todayISO(settings.timezone);
  const maxDate = addDaysISO(minDate, settings.booking_horizon_days);
  const closedDays = hours.filter((day) => day.is_closed).map((day) => day.day_of_week);

  // Expand shop-wide closures into individual dates so the calendar can grey
  // them out without a round trip.
  const blockedDates: string[] = [];
  timeOff
    .filter((entry) => entry.barber_id === null)
    .forEach((entry) => {
      for (
        let cursor = entry.starts_on > minDate ? entry.starts_on : minDate;
        cursor <= entry.ends_on && cursor <= maxDate;
        cursor = addDaysISO(cursor, 1)
      ) {
        blockedDates.push(cursor);
      }
    });

  return (
    <>
      <PageHeader
        eyebrow="Booking"
        title="Book your chair"
        description="Four short steps. You will see only the times we can genuinely give you the full appointment."
      />

      <section className="py-16 lg:py-24">
        <div className="container-page">
          {menu.length === 0 ? (
            <p className="py-16 text-center text-cream-dim">
              Online booking is being set up. Please call {settings.phone} to book.
            </p>
          ) : (
            <BookingForm
              menu={menu}
              barbers={barbers}
              currencySymbol={settings.currency_symbol}
              timezone={settings.timezone}
              minDate={minDate}
              maxDate={maxDate}
              closedDays={closedDays}
              blockedDates={blockedDates}
              shopPhone={settings.phone}
              initialServiceId={params.service}
              initialBarberId={params.barber}
            />
          )}
        </div>
      </section>
    </>
  );
}
