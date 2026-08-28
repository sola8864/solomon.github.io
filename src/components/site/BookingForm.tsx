'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { DatePicker } from './DatePicker';
import { CheckIcon, ClockIcon, SpinnerIcon, UserIcon } from '@/components/ui/Icons';
import { cx, formatPrice } from '@/lib/format';
import { formatDuration, formatLongDate, formatTime12h } from '@/lib/time';
import type { CategoryWithServices } from '@/lib/data/services';
import type { Barber, TimeSlot } from '@/lib/types';

interface BookingFormProps {
  menu: CategoryWithServices[];
  barbers: Barber[];
  currencySymbol: string;
  timezone: string;
  minDate: string;
  maxDate: string;
  closedDays: number[];
  blockedDates: string[];
  shopPhone: string;
  initialServiceId?: string;
  initialBarberId?: string;
}

interface Confirmation {
  reference: string;
  dateLabel: string;
  timeLabel: string;
  barberName: string;
  totalCents: number;
  durationMinutes: number;
  services: string[];
  customerEmail: string;
  emailSent: boolean;
}

const ANY_BARBER = 'any';

export function BookingForm({
  menu,
  barbers,
  currencySymbol,
  minDate,
  maxDate,
  closedDays,
  blockedDates,
  shopPhone,
  initialServiceId,
  initialBarberId,
}: BookingFormProps) {
  const allServices = useMemo(() => menu.flatMap((category) => category.services), [menu]);

  const [serviceIds, setServiceIds] = useState<string[]>(() =>
    initialServiceId && allServices.some((service) => service.id === initialServiceId)
      ? [initialServiceId]
      : [],
  );
  const [barberId, setBarberId] = useState<string>(
    initialBarberId && barbers.some((barber) => barber.id === initialBarberId)
      ? initialBarberId
      : ANY_BARBER,
  );
  const [date, setDate] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);

  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [slotsMessage, setSlotsMessage] = useState<string | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);

  const selected = useMemo(
    () => serviceIds.map((id) => allServices.find((service) => service.id === id)!).filter(Boolean),
    [serviceIds, allServices],
  );

  const totals = selected.reduce(
    (acc, service) => ({
      price: acc.price + service.price_cents,
      duration: acc.duration + service.duration_minutes,
    }),
    { price: 0, duration: 0 },
  );

  const toggleService = (id: string) => {
    setServiceIds((current) =>
      current.includes(id) ? current.filter((value) => value !== id) : [...current, id],
    );
    setTime(null);
  };

  // --- availability --------------------------------------------------------
  const requestId = useRef(0);

  const loadSlots = useCallback(async () => {
    if (!date || serviceIds.length === 0) {
      setSlots([]);
      setSlotsMessage(null);
      return;
    }

    const id = ++requestId.current;
    setLoadingSlots(true);
    setSlotsMessage(null);

    try {
      const params = new URLSearchParams({ date, services: serviceIds.join(',') });
      if (barberId !== ANY_BARBER) params.set('barber', barberId);

      const response = await fetch(`/api/availability?${params.toString()}`);
      const result = await response.json();

      // Ignore responses from a request the customer has already moved past.
      if (id !== requestId.current) return;

      if (!response.ok) {
        setSlots([]);
        setSlotsMessage(result.error ?? 'We could not load times for that date.');
        return;
      }

      setSlots(result.slots ?? []);
      setSlotsMessage(result.message ?? null);
    } catch {
      if (id === requestId.current) {
        setSlots([]);
        setSlotsMessage('We could not load available times. Please try again.');
      }
    } finally {
      if (id === requestId.current) setLoadingSlots(false);
    }
  }, [date, serviceIds, barberId]);

  useEffect(() => {
    setTime(null);
    void loadSlots();
  }, [loadSlots]);

  // --- submit ---------------------------------------------------------------
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({});
    setFormError(null);

    if (serviceIds.length === 0) {
      setFormError('Choose at least one service to continue.');
      return;
    }
    if (!date || !time) {
      setFormError('Choose a date and a time for your appointment.');
      return;
    }

    const formData = new FormData(event.currentTarget);
    setSubmitting(true);

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceIds,
          barberId: barberId === ANY_BARBER ? null : barberId,
          date,
          time,
          name: formData.get('name'),
          phone: formData.get('phone'),
          email: formData.get('email'),
          notes: formData.get('notes') ?? '',
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setErrors(result.errors ?? {});
        setFormError(result.error ?? 'We could not complete your booking.');
        // A 409 means the slot went while they were typing — refresh the grid.
        if (response.status === 409) {
          setTime(null);
          void loadSlots();
        }
        return;
      }

      setConfirmation({ ...result.booking, emailSent: result.emailSent });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setFormError('We could not reach the server. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmation) {
    return <ConfirmationPanel confirmation={confirmation} currencySymbol={currencySymbol} shopPhone={shopPhone} />;
  }

  const availableSlots = slots.filter((slot) => slot.available);

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-10 lg:grid-cols-[1fr_360px] lg:gap-14">
      <div className="space-y-14">
        {/* 1 — services ---------------------------------------------------- */}
        <Step number={1} title="Choose your service" hint="Pick as many as you need — we will block out the time for all of them.">
          <div className="space-y-8">
            {menu.map((category) => (
              <fieldset key={category.id}>
                <legend className="eyebrow mb-4">{category.name}</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {category.services.map((service) => {
                    const checked = serviceIds.includes(service.id);
                    return (
                      <label
                        key={service.id}
                        className={cx(
                          'flex cursor-pointer items-start gap-3 rounded-sm border p-4 transition-all duration-200',
                          checked
                            ? 'border-gold bg-gold/10'
                            : 'border-ink-line bg-ink-soft hover:border-gold/40',
                        )}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleService(service.id)}
                          className="sr-only"
                        />
                        <span
                          className={cx(
                            'mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[3px] border transition-colors',
                            checked ? 'border-gold bg-gold text-ink' : 'border-ink-line',
                          )}
                          aria-hidden="true"
                        >
                          {checked && <CheckIcon width={13} height={13} strokeWidth={2.5} />}
                        </span>

                        <span className="flex-1">
                          <span className="flex items-baseline justify-between gap-3">
                            <span className="text-[15px] text-cream">{service.name}</span>
                            <span className="font-display text-lg text-gold">
                              {formatPrice(service.price_cents, currencySymbol)}
                            </span>
                          </span>
                          <span className="mt-1 block text-[12px] uppercase tracking-[0.14em] text-cream-dim/70">
                            {formatDuration(service.duration_minutes)}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>
        </Step>

        {/* 2 — barber ------------------------------------------------------- */}
        {barbers.length > 0 && (
          <Step number={2} title="Choose your barber" hint="Not fussed? “Any barber” usually means more time slots.">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <BarberOption
                selected={barberId === ANY_BARBER}
                onSelect={() => setBarberId(ANY_BARBER)}
                name="Any Barber"
                detail="First one free"
              />
              {barbers.map((barber) => (
                <BarberOption
                  key={barber.id}
                  selected={barberId === barber.id}
                  onSelect={() => setBarberId(barber.id)}
                  name={barber.name}
                  detail={barber.specialty ?? undefined}
                />
              ))}
            </div>
          </Step>
        )}

        {/* 3 — date and time -------------------------------------------------- */}
        <Step
          number={barbers.length > 0 ? 3 : 2}
          title="Pick a date and time"
          hint={
            serviceIds.length === 0
              ? 'Choose a service above to see when we are free.'
              : 'Times shown are the ones still open for the full appointment.'
          }
        >
          <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
            <DatePicker
              value={date}
              onChange={setDate}
              minDate={minDate}
              maxDate={maxDate}
              closedDays={closedDays}
              blockedDates={blockedDates}
            />

            <div className="card min-h-[220px] p-5 sm:p-6">
              {!date ? (
                <p className="flex h-full items-center justify-center text-center text-sm text-cream-dim">
                  Select a date to see available times.
                </p>
              ) : loadingSlots ? (
                <p className="flex h-full items-center justify-center gap-2 text-sm text-cream-dim">
                  <SpinnerIcon width={17} height={17} /> Checking the diary…
                </p>
              ) : availableSlots.length === 0 ? (
                <p className="flex h-full items-center justify-center px-4 text-center text-sm text-cream-dim">
                  {slotsMessage ?? 'No times left on this date. Please choose another day.'}
                </p>
              ) : (
                <>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-cream-dim">
                    {formatLongDate(date, 'UTC')}
                  </p>
                  <div
                    className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-4"
                    role="radiogroup"
                    aria-label="Available times"
                  >
                    {availableSlots.map((slot) => (
                      <button
                        key={slot.time}
                        type="button"
                        role="radio"
                        aria-checked={time === slot.time}
                        onClick={() => setTime(slot.time)}
                        className={cx(
                          'rounded-sm border py-2.5 text-[13px] transition-all duration-200',
                          time === slot.time
                            ? 'border-gold bg-gold font-medium text-ink'
                            : 'border-ink-line text-cream hover:border-gold/60 hover:text-gold',
                        )}
                      >
                        {formatTime12h(slot.time)}
                      </button>
                    ))}
                  </div>
                  <p className="mt-5 border-t border-ink-line pt-4 text-[11px] text-cream-dim/60">
                    {availableSlots.length} slot{availableSlots.length === 1 ? '' : 's'} open ·
                    already-booked times are hidden
                  </p>
                </>
              )}
            </div>
          </div>
        </Step>

        {/* 4 — details -------------------------------------------------------- */}
        <Step number={barbers.length > 0 ? 4 : 3} title="Your details" hint="We only use these to confirm and, if we must, reschedule your appointment.">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="Full name" name="name" autoComplete="name" error={errors.name} required />
            <TextField
              label="Phone number"
              name="phone"
              type="tel"
              autoComplete="tel"
              error={errors.phone}
              required
            />
            <div className="sm:col-span-2">
              <TextField
                label="Email address"
                name="email"
                type="email"
                autoComplete="email"
                error={errors.email}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="notes" className="field-label">
                Notes for your barber (optional)
              </label>
              <textarea
                id="notes"
                name="notes"
                rows={3}
                maxLength={500}
                className={cx('field resize-y', errors.notes && 'field-error')}
                placeholder="Anything we should know — a photo reference, a sensitive scalp, a first cut."
              />
              {errors.notes && <p className="error-text">{errors.notes}</p>}
            </div>
          </div>
        </Step>
      </div>

      {/* summary ------------------------------------------------------------- */}
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="card p-6">
          <h2 className="eyebrow">Your appointment</h2>
          <hr className="rule-gold my-5" />

          {selected.length === 0 ? (
            <p className="py-6 text-center text-sm text-cream-dim">No services chosen yet.</p>
          ) : (
            <ul className="space-y-3">
              {selected.map((service) => (
                <li key={service.id} className="flex justify-between gap-4 text-sm">
                  <span className="text-cream">{service.name}</span>
                  <span className="shrink-0 text-cream-dim">
                    {formatPrice(service.price_cents, currencySymbol)}
                  </span>
                </li>
              ))}
            </ul>
          )}

          <dl className="mt-6 space-y-3 border-t border-ink-line pt-5 text-sm">
            <div className="flex items-center justify-between gap-4">
              <dt className="flex items-center gap-2 text-cream-dim">
                <UserIcon width={15} height={15} className="text-gold/70" /> Barber
              </dt>
              <dd className="text-cream">
                {barberId === ANY_BARBER
                  ? 'Any barber'
                  : (barbers.find((barber) => barber.id === barberId)?.name ?? 'Any barber')}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="flex items-center gap-2 text-cream-dim">
                <ClockIcon width={15} height={15} className="text-gold/70" /> Length
              </dt>
              <dd className="text-cream">
                {totals.duration > 0 ? formatDuration(totals.duration) : '—'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="text-cream-dim">When</dt>
              <dd className="text-right text-cream">
                {date && time ? (
                  <>
                    {formatLongDate(date, 'UTC')}
                    <span className="block text-gold">{formatTime12h(time)}</span>
                  </>
                ) : (
                  '—'
                )}
              </dd>
            </div>
          </dl>

          <div className="mt-5 flex items-baseline justify-between border-t border-ink-line pt-5">
            <span className="text-[11px] uppercase tracking-[0.2em] text-cream-dim">Total</span>
            <span className="font-display text-3xl text-gold">
              {formatPrice(totals.price, currencySymbol)}
            </span>
          </div>

          {formError && (
            <p
              role="alert"
              className="mt-5 rounded-sm border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300"
            >
              {formError}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || selected.length === 0 || !date || !time}
            className="btn-primary mt-6 w-full"
          >
            {submitting ? (
              <>
                <SpinnerIcon width={17} height={17} /> Confirming
              </>
            ) : (
              'Confirm Booking'
            )}
          </button>

          <p className="mt-4 text-center text-[12px] leading-relaxed text-cream-dim/60">
            No payment now — you settle up in the shop. Need to change something?{' '}
            <a href={`tel:${shopPhone.replace(/\s/g, '')}`} className="text-gold hover:underline">
              {shopPhone}
            </a>
          </p>
        </div>
      </aside>
    </form>
  );
}

function Step({
  number,
  title,
  hint,
  children,
}: {
  number: number;
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="flex items-baseline gap-4">
        <span className="font-display text-2xl text-gold/50">{String(number).padStart(2, '0')}</span>
        <div>
          <h2 className="heading-md text-xl">{title}</h2>
          {hint && <p className="mt-1.5 text-sm text-cream-dim">{hint}</p>}
        </div>
      </div>
      <hr className="rule-gold my-7" />
      {children}
    </section>
  );
}

function BarberOption({
  selected,
  onSelect,
  name,
  detail,
}: {
  selected: boolean;
  onSelect: () => void;
  name: string;
  detail?: string;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cx(
        'rounded-sm border p-4 text-left transition-all duration-200',
        selected ? 'border-gold bg-gold/10' : 'border-ink-line bg-ink-soft hover:border-gold/40',
      )}
    >
      <span className="block text-[15px] text-cream">{name}</span>
      {detail && <span className="mt-1 block text-[12px] text-cream-dim/70">{detail}</span>}
    </button>
  );
}

function TextField({
  label,
  name,
  error,
  type = 'text',
  ...props
}: {
  label: string;
  name: string;
  error?: string;
  type?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={name} className="field-label">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        className={cx('field', error && 'field-error')}
        {...props}
      />
      {error && (
        <p id={`${name}-error`} className="error-text">
          {error}
        </p>
      )}
    </div>
  );
}

function ConfirmationPanel({
  confirmation,
  currencySymbol,
  shopPhone,
}: {
  confirmation: Confirmation;
  currencySymbol: string;
  shopPhone: string;
}) {
  return (
    <div className="mx-auto max-w-xl text-center" role="status">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold/40 text-gold">
        <CheckIcon width={30} height={30} />
      </span>

      <h2 className="heading-lg mt-8">You are booked in</h2>
      <p className="body-text mt-4">
        {confirmation.emailSent
          ? `A confirmation is on its way to ${confirmation.customerEmail}.`
          : 'Save your reference below — we have your appointment in the diary.'}
      </p>

      <div className="card mt-10 p-8 text-left">
        <p className="text-center text-[11px] uppercase tracking-[0.24em] text-cream-dim">
          Booking reference
        </p>
        <p className="mt-2 text-center font-display text-3xl tracking-[0.1em] text-gold">
          {confirmation.reference}
        </p>

        <hr className="rule-gold my-7" />

        <dl className="space-y-4 text-sm">
          <Row label="When">
            {confirmation.dateLabel}
            <span className="block text-gold">{confirmation.timeLabel}</span>
          </Row>
          <Row label="Barber">{confirmation.barberName}</Row>
          <Row label="Service">{confirmation.services.join(', ')}</Row>
          <Row label="Length">{formatDuration(confirmation.durationMinutes)}</Row>
          <Row label="Total">
            <span className="font-display text-xl text-gold">
              {formatPrice(confirmation.totalCents, currencySymbol)}
            </span>
          </Row>
        </dl>
      </div>

      <p className="mt-8 text-sm text-cream-dim">
        Need to change or cancel? Call us on{' '}
        <a href={`tel:${shopPhone.replace(/\s/g, '')}`} className="text-gold hover:underline">
          {shopPhone}
        </a>{' '}
        and quote your reference.
      </p>

      <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
        <Link href="/" className="btn-outline w-full sm:w-auto">
          Back to Home
        </Link>
        <Link href="/gallery" className="btn-ghost w-full sm:w-auto">
          See the Gallery
        </Link>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-6">
      <dt className="shrink-0 text-cream-dim">{label}</dt>
      <dd className="text-right text-cream">{children}</dd>
    </div>
  );
}
