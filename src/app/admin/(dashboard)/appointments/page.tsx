import { Suspense } from 'react';
import { AppointmentFilters } from '@/components/admin/AppointmentFilters';
import { NewBookingPanel } from '@/components/admin/NewBookingPanel';
import { StatusSelect } from '@/components/admin/StatusSelect';
import { ActionForm, Collapsible, DeleteForm, StatusBadge } from '@/components/admin/Ui';
import { EmptyState, PageTitle, TextArea, SelectField } from '@/components/admin/Fields';
import { deleteBookingAction, updateBookingAction } from '@/app/admin/actions';
import { listBookings } from '@/lib/data/bookings';
import { getBarbers } from '@/lib/data/barbers';
import { getMenu } from '@/lib/data/services';
import { getSettings } from '@/lib/data/settings';
import { formatPrice } from '@/lib/format';
import {
  addDaysISO,
  DAY_NAMES_SHORT,
  formatDuration,
  formatLongDate,
  formatShortDate,
  formatTime12h,
  todayISO,
  zonedParts,
  zonedToUtc,
} from '@/lib/time';
import { BOOKING_STATUSES, type BookingStatus, type BookingWithDetails } from '@/lib/types';

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: Promise<Record<string, string | undefined>>;
}

/** Turns the filter query string into an instant range. */
function resolveRange(range: string, anchor: string, timezone: string) {
  const iso = (dateISO: string) => zonedToUtc(dateISO, '00:00', timezone).toISOString();

  switch (range) {
    case 'day':
      return { from: iso(anchor), to: iso(addDaysISO(anchor, 1)), label: formatLongDate(anchor, timezone) };
    case 'week': {
      const weekStart = addDaysISO(anchor, -((new Date(`${anchor}T12:00:00Z`).getUTCDay() + 6) % 7));
      return {
        from: iso(weekStart),
        to: iso(addDaysISO(weekStart, 7)),
        label: `Week of ${formatShortDate(weekStart, timezone)}`,
        weekStart,
      };
    }
    case 'past':
      return { from: iso(addDaysISO(anchor, -90)), to: iso(anchor), label: 'Last 90 days' };
    default:
      return { from: iso(anchor), to: iso(addDaysISO(anchor, 60)), label: 'Next 60 days' };
  }
}

export default async function AppointmentsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const settings = await getSettings();
  const timezone = settings.timezone;

  const today = todayISO(timezone);
  const range = params.range ?? 'upcoming';
  const anchor = params.date ?? today;
  const view = params.view ?? 'list';
  const window = resolveRange(range, anchor, timezone);

  const [bookings, barbers, menu] = await Promise.all([
    listBookings({
      from: window.from,
      to: window.to,
      barberId: params.barber || undefined,
      status: (params.status as BookingStatus) || undefined,
      search: params.q || undefined,
    }),
    getBarbers({ activeOnly: false }),
    getMenu(),
  ]);

  const ordered = range === 'past' ? [...bookings].reverse() : bookings;

  return (
    <>
      <PageTitle
        eyebrow="Diary"
        title="Appointments"
        description={`${bookings.length} booking${bookings.length === 1 ? '' : 's'} · ${window.label}`}
      />

      <Suspense fallback={<div className="card mb-6 h-24" />}>
        <NewBookingPanel
          menu={menu}
          barbers={barbers.filter((barber) => barber.is_active)}
          currencySymbol={settings.currency_symbol}
          defaultDate={range === 'day' ? anchor : today}
          defaultOpen={params.new === '1'}
        />
      </Suspense>

      <Suspense fallback={<div className="card mb-6 h-24" />}>
        <AppointmentFilters
          barbers={barbers}
          defaults={{
            range,
            date: anchor,
            barber: params.barber ?? '',
            status: params.status ?? '',
            q: params.q ?? '',
            view,
          }}
        />
      </Suspense>

      {ordered.length === 0 ? (
        <EmptyState>No bookings match these filters.</EmptyState>
      ) : view === 'calendar' ? (
        <CalendarView
          bookings={ordered}
          timezone={timezone}
          weekStart={
            'weekStart' in window && window.weekStart
              ? window.weekStart
              : addDaysISO(anchor, -((new Date(`${anchor}T12:00:00Z`).getUTCDay() + 6) % 7))
          }
        />
      ) : (
        <div className="card px-6 lg:px-8">
          {ordered.map((booking) => {
            const parts = zonedParts(booking.starts_at, timezone);
            return (
              <Collapsible
                key={booking.id}
                title={
                  <span className="flex flex-wrap items-baseline gap-x-3">
                    <span className="text-gold">
                      {formatShortDate(parts.dateISO, timezone)} · {formatTime12h(parts.time)}
                    </span>
                    <span>{booking.customer_name}</span>
                  </span>
                }
                subtitle={`${booking.services.map((service) => service.service_name).join(', ')} · ${
                  booking.barber?.name ?? 'Any barber'
                } · ${formatDuration(booking.duration_minutes)} · ${formatPrice(
                  booking.total_price_cents,
                  settings.currency_symbol,
                )}`}
                badge={<StatusBadge status={booking.status} />}
              >
                <div className="grid gap-8 lg:grid-cols-2">
                  <dl className="space-y-3 text-sm">
                    <Detail label="Reference">{booking.reference}</Detail>
                    <Detail label="Phone">
                      <a href={`tel:${booking.customer_phone}`} className="text-gold hover:underline">
                        {booking.customer_phone}
                      </a>
                    </Detail>
                    <Detail label="Email">
                      <a href={`mailto:${booking.customer_email}`} className="text-gold hover:underline">
                        {booking.customer_email}
                      </a>
                    </Detail>
                    <Detail label="Booked">{formatShortDate(booking.created_at, timezone)}</Detail>
                    <Detail label="Notes">{booking.notes || '—'}</Detail>
                    <Detail label="Quick status">
                      <StatusSelect id={booking.id} status={booking.status} />
                    </Detail>
                  </dl>

                  <div>
                    <ActionForm action={updateBookingAction} submitLabel="Save changes">
                      <input type="hidden" name="id" value={booking.id} />
                      <SelectField label="Status" name="status" defaultValue={booking.status}>
                        {BOOKING_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status.replace('_', ' ')}
                          </option>
                        ))}
                      </SelectField>
                      <TextArea
                        label="Notes"
                        name="notes"
                        rows={3}
                        defaultValue={booking.notes ?? ''}
                        className="mt-5"
                      />
                    </ActionForm>

                    <div className="mt-6 border-t border-ink-line pt-5">
                      <DeleteForm
                        action={deleteBookingAction}
                        id={booking.id}
                        label="Delete booking"
                        confirmMessage="Delete this booking for good?"
                      />
                    </div>
                  </div>
                </div>
              </Collapsible>
            );
          })}
        </div>
      )}
    </>
  );
}

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-4">
      <dt className="w-28 shrink-0 text-cream-dim">{label}</dt>
      <dd className="min-w-0 flex-1 break-words text-cream">{children}</dd>
    </div>
  );
}

function CalendarView({
  bookings,
  timezone,
  weekStart,
}: {
  bookings: BookingWithDetails[];
  timezone: string;
  weekStart: string;
}) {
  const days = Array.from({ length: 7 }, (_, index) => addDaysISO(weekStart, index));

  return (
    <div className="overflow-x-auto">
      <div className="grid min-w-[900px] grid-cols-7 gap-3">
        {days.map((dateISO) => {
          const dayBookings = bookings
            .filter((booking) => zonedParts(booking.starts_at, timezone).dateISO === dateISO)
            .sort((a, b) => a.starts_at.localeCompare(b.starts_at));
          const weekday = new Date(`${dateISO}T12:00:00Z`).getUTCDay();

          return (
            <div key={dateISO} className="card min-h-[320px] p-3">
              <p className="text-[11px] uppercase tracking-[0.16em] text-gold">
                {DAY_NAMES_SHORT[weekday]}
              </p>
              <p className="mt-0.5 text-sm text-cream-dim">{formatShortDate(dateISO, timezone)}</p>

              <ul className="mt-4 space-y-2">
                {dayBookings.length === 0 && (
                  <li className="text-[12px] text-cream-dim/50">Nothing booked</li>
                )}
                {dayBookings.map((booking) => (
                  <li
                    key={booking.id}
                    className="rounded-sm border border-ink-line bg-ink px-3 py-2 text-[12px]"
                  >
                    <p className="text-gold">{zonedParts(booking.starts_at, timezone).time}</p>
                    <p className="mt-0.5 truncate text-cream">{booking.customer_name}</p>
                    <p className="truncate text-cream-dim">
                      {booking.services[0]?.service_name ?? '—'}
                    </p>
                    <p className="mt-1 truncate text-cream-dim/70">
                      {booking.barber?.name ?? 'Any barber'}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
