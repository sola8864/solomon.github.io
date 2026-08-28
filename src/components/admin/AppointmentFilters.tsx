'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { cx } from '@/lib/format';
import type { Barber } from '@/lib/types';
import { BOOKING_STATUSES } from '@/lib/types';
import { STATUS_LABELS } from './Ui';

const RANGES = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'past', label: 'Past' },
];

export function AppointmentFilters({
  barbers,
  defaults,
}: {
  barbers: Barber[];
  defaults: { range: string; date: string; barber: string; status: string; q: string; view: string };
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState(defaults.q);

  const update = (patch: Record<string, string>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(patch).forEach(([key, value]) => {
      if (value) params.set(key, value);
      else params.delete(key);
    });
    params.delete('new');
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="card mb-6 p-5">
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex rounded-sm border border-ink-line p-1" role="group" aria-label="Date range">
          {RANGES.map((range) => (
            <button
              key={range.value}
              type="button"
              onClick={() => update({ range: range.value })}
              aria-pressed={defaults.range === range.value}
              className={cx(
                'rounded-sm px-4 py-2 text-[12px] uppercase tracking-[0.12em] transition-colors',
                defaults.range === range.value ? 'bg-gold text-ink' : 'text-cream-dim hover:text-cream',
              )}
            >
              {range.label}
            </button>
          ))}
        </div>

        {(defaults.range === 'day' || defaults.range === 'week') && (
          <div>
            <label htmlFor="filter-date" className="field-label">
              {defaults.range === 'week' ? 'Week of' : 'Date'}
            </label>
            <input
              id="filter-date"
              type="date"
              value={defaults.date}
              onChange={(event) => update({ date: event.target.value })}
              className="field !py-2.5"
            />
          </div>
        )}

        <div>
          <label htmlFor="filter-barber" className="field-label">
            Barber
          </label>
          <select
            id="filter-barber"
            value={defaults.barber}
            onChange={(event) => update({ barber: event.target.value })}
            className="field !py-2.5"
          >
            <option value="">All barbers</option>
            {barbers.map((barber) => (
              <option key={barber.id} value={barber.id}>
                {barber.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-status" className="field-label">
            Status
          </label>
          <select
            id="filter-status"
            value={defaults.status}
            onChange={(event) => update({ status: event.target.value })}
            className="field !py-2.5"
          >
            <option value="">All statuses</option>
            {BOOKING_STATUSES.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </div>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            update({ q: search });
          }}
          className="min-w-[200px] flex-1"
        >
          <label htmlFor="filter-q" className="field-label">
            Search
          </label>
          <input
            id="filter-q"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Name, phone, email or reference"
            className="field !py-2.5"
          />
        </form>

        <div className="flex rounded-sm border border-ink-line p-1" role="group" aria-label="View">
          {['list', 'calendar'].map((view) => (
            <button
              key={view}
              type="button"
              onClick={() => update({ view })}
              aria-pressed={defaults.view === view}
              className={cx(
                'rounded-sm px-4 py-2 text-[12px] uppercase tracking-[0.12em] capitalize transition-colors',
                defaults.view === view ? 'bg-gold text-ink' : 'text-cream-dim hover:text-cream',
              )}
            >
              {view}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
