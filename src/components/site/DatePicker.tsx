'use client';

import { useMemo, useState } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '@/components/ui/Icons';
import { addDaysISO, DAY_NAMES_SHORT, dayOfWeekFor } from '@/lib/time';
import { cx } from '@/lib/format';

interface DatePickerProps {
  value: string | null;
  onChange: (dateISO: string) => void;
  /** Earliest selectable date, 'YYYY-MM-DD' in the shop's timezone. */
  minDate: string;
  maxDate: string;
  /** Weekdays the shop never opens (0 = Sunday). */
  closedDays: number[];
  /** Individual dates the shop is closed, e.g. bank holidays. */
  blockedDates: string[];
}

const pad = (n: number) => String(n).padStart(2, '0');
const toISO = (year: number, month: number, day: number) => `${year}-${pad(month + 1)}-${pad(day)}`;

/** Month grid built from plain date strings, so nothing drifts across timezones. */
export function DatePicker({
  value,
  onChange,
  minDate,
  maxDate,
  closedDays,
  blockedDates,
}: DatePickerProps) {
  const [year, month] = (value ?? minDate).split('-').map(Number);
  const [view, setView] = useState({ year, month: month - 1 });

  const blocked = useMemo(() => new Set(blockedDates), [blockedDates]);

  const { cells, monthLabel, canGoBack, canGoForward } = useMemo(() => {
    const first = new Date(Date.UTC(view.year, view.month, 1));
    const daysInMonth = new Date(Date.UTC(view.year, view.month + 1, 0)).getUTCDate();
    // Grid starts on Monday.
    const leadingBlanks = (first.getUTCDay() + 6) % 7;

    const days = Array.from({ length: daysInMonth }, (_, index) => {
      const dateISO = toISO(view.year, view.month, index + 1);
      const weekday = dayOfWeekFor(dateISO);
      const disabled =
        dateISO < minDate || dateISO > maxDate || closedDays.includes(weekday) || blocked.has(dateISO);
      return { day: index + 1, dateISO, disabled };
    });

    const monthStart = toISO(view.year, view.month, 1);
    const monthEnd = toISO(view.year, view.month, daysInMonth);

    return {
      cells: [...Array.from({ length: leadingBlanks }, () => null), ...days],
      monthLabel: new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }).format(first),
      canGoBack: monthStart > minDate,
      canGoForward: monthEnd < maxDate,
    };
  }, [view, minDate, maxDate, closedDays, blocked]);

  const shiftMonth = (delta: number) => {
    setView((current) => {
      const next = new Date(Date.UTC(current.year, current.month + delta, 1));
      return { year: next.getUTCFullYear(), month: next.getUTCMonth() };
    });
  };

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => shiftMonth(-1)}
          disabled={!canGoBack}
          aria-label="Previous month"
          className="flex h-9 w-9 items-center justify-center rounded-sm border border-ink-line text-cream-dim transition-colors hover:border-gold/60 hover:text-gold disabled:opacity-30 disabled:hover:border-ink-line disabled:hover:text-cream-dim"
        >
          <ChevronLeftIcon width={16} height={16} />
        </button>

        <p className="font-display text-lg text-cream" aria-live="polite">
          {monthLabel}
        </p>

        <button
          type="button"
          onClick={() => shiftMonth(1)}
          disabled={!canGoForward}
          aria-label="Next month"
          className="flex h-9 w-9 items-center justify-center rounded-sm border border-ink-line text-cream-dim transition-colors hover:border-gold/60 hover:text-gold disabled:opacity-30 disabled:hover:border-ink-line disabled:hover:text-cream-dim"
        >
          <ChevronRightIcon width={16} height={16} />
        </button>
      </div>

      <div className="mt-6 grid grid-cols-7 gap-1 text-center">
        {[1, 2, 3, 4, 5, 6, 0].map((weekday) => (
          <abbr
            key={weekday}
            title={DAY_NAMES_SHORT[weekday]}
            className="pb-2 text-[10px] uppercase tracking-[0.14em] text-cream-dim/60 no-underline"
          >
            {DAY_NAMES_SHORT[weekday].slice(0, 2)}
          </abbr>
        ))}

        {cells.map((cell, index) =>
          cell === null ? (
            <span key={`blank-${index}`} />
          ) : (
            <button
              key={cell.dateISO}
              type="button"
              disabled={cell.disabled}
              onClick={() => onChange(cell.dateISO)}
              aria-pressed={value === cell.dateISO}
              aria-label={cell.dateISO}
              className={cx(
                'aspect-square rounded-sm text-sm transition-all duration-200',
                cell.disabled && 'cursor-not-allowed text-cream-dim/25 line-through',
                !cell.disabled && value !== cell.dateISO && 'text-cream hover:bg-gold/15 hover:text-gold',
                value === cell.dateISO && 'bg-gold font-medium text-ink',
              )}
            >
              {cell.day}
            </button>
          ),
        )}
      </div>

      <p className="mt-5 border-t border-ink-line pt-4 text-[11px] text-cream-dim/60">
        Crossed-out dates are days the shop is closed.
      </p>
    </div>
  );
}
