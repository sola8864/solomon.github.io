'use client';

import { useState, useTransition } from 'react';
import { setBookingStatusAction } from '@/app/admin/actions';
import { BOOKING_STATUSES, type BookingStatus } from '@/lib/types';
import { STATUS_STYLES, STATUS_LABELS } from './Ui';
import { cx } from '@/lib/format';

/** Inline status change straight from a row in the list. */
export function StatusSelect({ id, status }: { id: string; status: BookingStatus }) {
  const [current, setCurrent] = useState(status);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <span className="inline-flex items-center gap-2">
      <label className="sr-only" htmlFor={`status-${id}`}>
        Booking status
      </label>
      <select
        id={`status-${id}`}
        value={current}
        disabled={pending}
        onChange={(event) => {
          const next = event.target.value as BookingStatus;
          const previous = current;
          setCurrent(next);
          setError(null);
          startTransition(async () => {
            const result = await setBookingStatusAction(id, next);
            if (!result.ok) {
              setCurrent(previous);
              setError(result.error ?? 'Could not update');
            }
          });
        }}
        className={cx(
          'cursor-pointer rounded-full border px-3 py-1 text-[11px] uppercase tracking-[0.12em] transition-opacity disabled:opacity-50',
          STATUS_STYLES[current],
        )}
      >
        {BOOKING_STATUSES.map((option) => (
          <option key={option} value={option} className="bg-ink text-cream">
            {STATUS_LABELS[option]}
          </option>
        ))}
      </select>
      {error && <span className="text-[12px] text-red-400">{error}</span>}
    </span>
  );
}
