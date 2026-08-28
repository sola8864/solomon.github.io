/**
 * Timezone helpers.
 *
 * The shop's opening hours are wall-clock times in `settings.timezone`, while
 * bookings are stored as absolute instants (timestamptz). These helpers convert
 * between the two without pulling in a date library, so a booking made from
 * another country still lands in the right chair at the right time.
 */

const pad = (n: number) => String(n).padStart(2, '0');

/** Milliseconds a timezone is ahead of UTC at a given instant. */
function zoneOffsetMs(instant: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(instant);

  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value ?? '0');

  // `hour` comes back as 24 at midnight in some runtimes; normalise it.
  const hour = get('hour') % 24;
  const asUtc = Date.UTC(get('year'), get('month') - 1, get('day'), hour, get('minute'), get('second'));
  return asUtc - instant.getTime();
}

/** Turn a wall-clock date + time in `timeZone` into the matching UTC instant. */
export function zonedToUtc(dateISO: string, time: string, timeZone: string): Date {
  const [year, month, day] = dateISO.split('-').map(Number);
  const [hour, minute] = time.split(':').map(Number);
  const naive = Date.UTC(year, month - 1, day, hour, minute, 0, 0);

  // Two passes settle daylight-saving boundaries: the first guess uses the
  // offset at the naive instant, the second uses the offset where it landed.
  let utc = naive - zoneOffsetMs(new Date(naive), timeZone);
  utc = naive - zoneOffsetMs(new Date(utc), timeZone);
  return new Date(utc);
}

/** Wall-clock pieces of an instant, as seen in `timeZone`. */
export function zonedParts(instant: Date | string, timeZone: string) {
  const date = typeof instant === 'string' ? new Date(instant) : instant;
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'short',
  }).formatToParts(date);

  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? '';
  const weekdayIndex = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
  const hour = Number(get('hour')) % 24;

  return {
    dateISO: `${get('year')}-${get('month')}-${get('day')}`,
    time: `${pad(hour)}:${get('minute')}`,
    dayOfWeek: weekdayIndex,
  };
}

/** Today's date in the shop's timezone, as 'YYYY-MM-DD'. */
export function todayISO(timeZone: string): string {
  return zonedParts(new Date(), timeZone).dateISO;
}

/** Day of week (0 = Sunday) for a 'YYYY-MM-DD' string, timezone independent. */
export function dayOfWeekFor(dateISO: string): number {
  const [year, month, day] = dateISO.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

export function addDaysISO(dateISO: string, days: number): string {
  const [year, month, day] = dateISO.split('-').map(Number);
  const next = new Date(Date.UTC(year, month - 1, day + days));
  return `${next.getUTCFullYear()}-${pad(next.getUTCMonth() + 1)}-${pad(next.getUTCDate())}`;
}

export const minutesFromTime = (time: string): number => {
  const [hour, minute] = time.split(':').map(Number);
  return hour * 60 + minute;
};

export const timeFromMinutes = (minutes: number): string =>
  `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;

/** '14:30' -> '2:30 PM' */
export function formatTime12h(time: string): string {
  const [hour, minute] = time.split(':').map(Number);
  const suffix = hour >= 12 ? 'PM' : 'AM';
  const display = hour % 12 === 0 ? 12 : hour % 12;
  return `${display}:${pad(minute)} ${suffix}`;
}

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const DAY_NAMES_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Human date such as 'Thursday, 12 June 2025', rendered in the shop's zone. */
export function formatLongDate(value: string | Date, timeZone: string): string {
  const date =
    typeof value === 'string' && value.length === 10 ? new Date(`${value}T12:00:00Z`) : new Date(value);
  return new Intl.DateTimeFormat('en-GB', {
    timeZone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatShortDate(value: string | Date, timeZone: string): string {
  const date =
    typeof value === 'string' && value.length === 10 ? new Date(`${value}T12:00:00Z`) : new Date(value);
  return new Intl.DateTimeFormat('en-GB', {
    timeZone,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/** Instant -> '12 Jun, 2:30 PM' in the shop's zone. */
export function formatDateTime(value: string | Date, timeZone: string): string {
  const parts = zonedParts(typeof value === 'string' ? new Date(value) : value, timeZone);
  return `${formatShortDate(parts.dateISO, timeZone)} · ${formatTime12h(parts.time)}`;
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} hr` : `${hours} hr ${rest} min`;
}
