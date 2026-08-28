import Link from 'next/link';
import { PageTitle } from '@/components/admin/Fields';
import { StatusBadge } from '@/components/admin/Ui';
import { listBookings } from '@/lib/data/bookings';
import { getSettings } from '@/lib/data/settings';
import { getBarbers } from '@/lib/data/barbers';
import { formatPrice } from '@/lib/format';
import { addDaysISO, formatLongDate, formatShortDate, todayISO, zonedParts, zonedToUtc } from '@/lib/time';
import { BLOCKING_STATUSES } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const settings = await getSettings();
  const timezone = settings.timezone;

  const today = todayISO(timezone);
  const weekStart = addDaysISO(today, -((new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7));

  const [todayBookings, weekBookings, upcoming, barbers] = await Promise.all([
    listBookings({
      from: zonedToUtc(today, '00:00', timezone).toISOString(),
      to: zonedToUtc(addDaysISO(today, 1), '00:00', timezone).toISOString(),
    }),
    listBookings({
      from: zonedToUtc(weekStart, '00:00', timezone).toISOString(),
      to: zonedToUtc(addDaysISO(weekStart, 7), '00:00', timezone).toISOString(),
    }),
    listBookings({
      from: zonedToUtc(addDaysISO(today, 1), '00:00', timezone).toISOString(),
      to: zonedToUtc(addDaysISO(today, 8), '00:00', timezone).toISOString(),
      limit: 12,
    }),
    getBarbers({ activeOnly: false }),
  ]);

  const liveWeek = weekBookings.filter((booking) => BLOCKING_STATUSES.includes(booking.status));
  const liveToday = todayBookings.filter((booking) => BLOCKING_STATUSES.includes(booking.status));

  const weekRevenue = liveWeek.reduce((total, booking) => total + booking.total_price_cents, 0);

  // Most-booked service across the week.
  const serviceCounts = new Map<string, number>();
  liveWeek.forEach((booking) =>
    booking.services.forEach((service) =>
      serviceCounts.set(service.service_name, (serviceCounts.get(service.service_name) ?? 0) + 1),
    ),
  );
  const topService = [...serviceCounts.entries()].sort((a, b) => b[1] - a[1])[0];

  const stats = [
    { label: "Today's appointments", value: String(liveToday.length), detail: formatLongDate(today, timezone) },
    { label: 'Booked this week', value: String(liveWeek.length), detail: `From ${formatShortDate(weekStart, timezone)}` },
    {
      label: 'Expected takings',
      value: formatPrice(weekRevenue, settings.currency_symbol),
      detail: 'This week, excluding cancellations',
    },
    {
      label: 'Most popular',
      value: topService ? topService[0] : '—',
      detail: topService ? `${topService[1]} booking${topService[1] === 1 ? '' : 's'} this week` : 'No bookings yet',
      small: true,
    },
  ];

  return (
    <>
      <PageTitle
        eyebrow="Overview"
        title="Dashboard"
        description="Today at a glance, and what is coming up over the next week."
        action={
          <Link href="/admin/appointments?new=1" className="btn-primary !px-6 !py-3">
            Add Booking
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="card p-6">
            <p className="text-[11px] uppercase tracking-[0.18em] text-cream-dim">{stat.label}</p>
            <p
              className={
                stat.small
                  ? 'mt-3 font-display text-xl leading-snug text-gold'
                  : 'mt-3 font-display text-4xl text-gold'
              }
            >
              {stat.value}
            </p>
            <p className="mt-2 text-[12px] text-cream-dim/70">{stat.detail}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-2">
        <section className="card p-6 lg:p-8">
          <div className="flex items-center justify-between gap-4">
            <h2 className="heading-md text-lg">Today</h2>
            <Link
              href={`/admin/appointments?date=${today}`}
              className="text-[12px] uppercase tracking-[0.14em] text-gold hover:underline"
            >
              Open day →
            </Link>
          </div>

          <div className="mt-6">
            {liveToday.length === 0 ? (
              <p className="rounded-sm border border-dashed border-ink-line px-6 py-10 text-center text-sm text-cream-dim">
                Nothing in the diary today.
              </p>
            ) : (
              <ul className="divide-y divide-ink-line">
                {liveToday.map((booking) => (
                  <li key={booking.id} className="flex items-center gap-4 py-4">
                    <span className="w-16 shrink-0 font-display text-lg text-gold">
                      {zonedParts(booking.starts_at, timezone).time}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] text-cream">{booking.customer_name}</span>
                      <span className="block truncate text-[13px] text-cream-dim">
                        {booking.services.map((service) => service.service_name).join(', ')}
                        {booking.barber && ` · ${booking.barber.name}`}
                      </span>
                    </span>
                    <StatusBadge status={booking.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="card p-6 lg:p-8">
          <div className="flex items-center justify-between gap-4">
            <h2 className="heading-md text-lg">Next seven days</h2>
            <Link
              href="/admin/appointments"
              className="text-[12px] uppercase tracking-[0.14em] text-gold hover:underline"
            >
              All bookings →
            </Link>
          </div>

          <div className="mt-6">
            {upcoming.length === 0 ? (
              <p className="rounded-sm border border-dashed border-ink-line px-6 py-10 text-center text-sm text-cream-dim">
                Nothing booked yet for the week ahead.
              </p>
            ) : (
              <ul className="divide-y divide-ink-line">
                {upcoming.map((booking) => {
                  const parts = zonedParts(booking.starts_at, timezone);
                  return (
                    <li key={booking.id} className="flex items-center gap-4 py-4">
                      <span className="w-24 shrink-0">
                        <span className="block text-[13px] text-cream">
                          {formatShortDate(parts.dateISO, timezone)}
                        </span>
                        <span className="block text-[13px] text-gold">{parts.time}</span>
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] text-cream">
                          {booking.customer_name}
                        </span>
                        <span className="block truncate text-[13px] text-cream-dim">
                          {booking.services.map((service) => service.service_name).join(', ')}
                        </span>
                      </span>
                      <span className="shrink-0 text-sm text-cream-dim">
                        {booking.barber?.name ?? 'Any'}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      </div>

      <section className="card mt-6 p-6 lg:p-8">
        <h2 className="heading-md text-lg">Chair load this week</h2>
        <p className="mt-1.5 text-sm text-cream-dim">Live bookings per barber, Monday to Sunday.</p>

        <ul className="mt-7 space-y-4">
          {barbers.map((barber) => {
            const count = liveWeek.filter((booking) => booking.barber_id === barber.id).length;
            const busiest = Math.max(
              1,
              ...barbers.map(
                (other) => liveWeek.filter((booking) => booking.barber_id === other.id).length,
              ),
            );
            return (
              <li key={barber.id}>
                <div className="flex items-baseline justify-between gap-4 text-sm">
                  <span className="text-cream">
                    {barber.name}
                    {!barber.is_active && (
                      <span className="ml-2 text-[11px] uppercase tracking-[0.14em] text-cream-dim/60">
                        inactive
                      </span>
                    )}
                  </span>
                  <span className="text-cream-dim">
                    {count} booking{count === 1 ? '' : 's'}
                  </span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink-raised">
                  <div
                    className="h-full rounded-full bg-gold/70"
                    style={{ width: `${(count / busiest) * 100}%` }}
                  />
                </div>
              </li>
            );
          })}
          {barbers.length === 0 && (
            <li className="text-sm text-cream-dim">
              No barbers yet —{' '}
              <Link href="/admin/barbers" className="text-gold hover:underline">
                add your team
              </Link>
              .
            </li>
          )}
        </ul>
      </section>
    </>
  );
}
