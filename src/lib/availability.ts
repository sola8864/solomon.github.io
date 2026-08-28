import { getBarbers } from '@/lib/data/barbers';
import { getBarberSchedules, getTimeOff, getWorkingHours } from '@/lib/data/availability';
import { getBusyBookings } from '@/lib/data/bookings';
import { getSettings } from '@/lib/data/settings';
import {
  addDaysISO,
  dayOfWeekFor,
  minutesFromTime,
  timeFromMinutes,
  todayISO,
  zonedToUtc,
} from '@/lib/time';
import type { Barber, TimeSlot } from '@/lib/types';

export interface AvailabilityRequest {
  /** 'YYYY-MM-DD' in the shop's timezone. */
  dateISO: string;
  /** Total length of the appointment, i.e. the sum of the chosen services. */
  durationMinutes: number;
  /** A specific barber, or null/undefined for "Any Barber". */
  barberId?: string | null;
  /** Ignore this booking's own slot — used when the admin reschedules. */
  excludeBookingId?: string;
}

export interface AvailabilityResult {
  dateISO: string;
  slots: TimeSlot[];
  /** True when the shop takes no bookings at all on this date. */
  closed: boolean;
  /** Customer-facing explanation when `closed` is true or nothing is free. */
  message: string | null;
  timezone: string;
}

const overlaps = (aStart: number, aEnd: number, bStart: number, bEnd: number) =>
  aStart < bEnd && aEnd > bStart;

/**
 * Works out every bookable start time on a given day.
 *
 * A slot survives only if some barber can take the *whole* appointment: they
 * work that day, they are not on time off, the appointment finishes before the
 * shop closes, and nothing else is already in their chair.
 */
export async function getAvailability(request: AvailabilityRequest): Promise<AvailabilityResult> {
  const { dateISO, durationMinutes, barberId, excludeBookingId } = request;

  const [settings, workingHours, allBarbers, schedules, timeOff] = await Promise.all([
    getSettings(),
    getWorkingHours(),
    getBarbers({ activeOnly: true }),
    getBarberSchedules(),
    getTimeOff(),
  ]);

  const timezone = settings.timezone;
  const base: AvailabilityResult = { dateISO, slots: [], closed: true, message: null, timezone };

  const today = todayISO(timezone);
  if (dateISO < today) {
    return { ...base, message: 'That date has already passed.' };
  }
  if (dateISO > addDaysISO(today, settings.booking_horizon_days)) {
    return {
      ...base,
      message: `Bookings open ${settings.booking_horizon_days} days ahead. Please pick an earlier date.`,
    };
  }

  const dayOfWeek = dayOfWeekFor(dateISO);
  const hours = workingHours.find((row) => row.day_of_week === dayOfWeek);
  if (!hours || hours.is_closed) {
    return { ...base, message: 'The shop is closed on this day.' };
  }

  const shopClosure = timeOff.find(
    (entry) => entry.barber_id === null && entry.starts_on <= dateISO && entry.ends_on >= dateISO,
  );
  if (shopClosure) {
    return { ...base, message: shopClosure.reason || 'The shop is closed on this date.' };
  }

  // --- who could take this appointment ------------------------------------
  const barberPool = barberId ? allBarbers.filter((barber) => barber.id === barberId) : allBarbers;

  const shopOpen = minutesFromTime(hours.opens_at);
  const shopClose = minutesFromTime(hours.closes_at);

  interface Chair {
    barber: Barber | null;
    startMinutes: number;
    endMinutes: number;
  }

  const chairs: Chair[] = barberPool
    .filter(
      (barber) =>
        !timeOff.some(
          (entry) =>
            entry.barber_id === barber.id && entry.starts_on <= dateISO && entry.ends_on >= dateISO,
        ),
    )
    .map((barber): Chair | null => {
      const schedule = schedules.find(
        (row) => row.barber_id === barber.id && row.day_of_week === dayOfWeek,
      );
      // No schedule row means the barber simply follows the shop's hours.
      if (!schedule) return { barber, startMinutes: shopOpen, endMinutes: shopClose };
      if (!schedule.is_working) return null;
      return {
        barber,
        startMinutes: Math.max(shopOpen, minutesFromTime(schedule.starts_at)),
        endMinutes: Math.min(shopClose, minutesFromTime(schedule.ends_at)),
      };
    })
    .filter((chair): chair is Chair => chair !== null && chair.endMinutes > chair.startMinutes);

  // A shop that has not added barbers yet still takes bookings — one chair.
  if (allBarbers.length === 0) {
    chairs.push({ barber: null, startMinutes: shopOpen, endMinutes: shopClose });
  }

  if (chairs.length === 0) {
    return {
      ...base,
      closed: false,
      message: barberId
        ? 'This barber is not available on the selected date.'
        : 'No barbers are working on this date.',
    };
  }

  // --- what is already booked ---------------------------------------------
  const dayStart = zonedToUtc(dateISO, '00:00', timezone);
  const dayEnd = zonedToUtc(addDaysISO(dateISO, 1), '00:00', timezone);
  const busy = await getBusyBookings(dayStart.toISOString(), dayEnd.toISOString(), excludeBookingId);

  const busyByBarber = new Map<string, Array<{ start: number; end: number }>>();
  busy.forEach((booking) => {
    const key = booking.barber_id ?? 'unassigned';
    const list = busyByBarber.get(key) ?? [];
    list.push({
      start: new Date(booking.starts_at).getTime(),
      end: new Date(booking.ends_at).getTime(),
    });
    busyByBarber.set(key, list);
  });

  // --- build the grid -------------------------------------------------------
  const step = Math.max(5, settings.booking_slot_minutes);
  const earliestStart = Date.now() + settings.booking_lead_hours * 60 * 60 * 1000;
  const slots: TimeSlot[] = [];

  for (let minute = shopOpen; minute + durationMinutes <= shopClose; minute += step) {
    const time = timeFromMinutes(minute);
    const startsAt = zonedToUtc(dateISO, time, timezone);
    const startMs = startsAt.getTime();
    const endMs = startMs + durationMinutes * 60 * 1000;

    if (startMs < earliestStart) continue;

    const freeBarbers = chairs.filter((chair) => {
      if (minute < chair.startMinutes || minute + durationMinutes > chair.endMinutes) return false;
      const taken = busyByBarber.get(chair.barber?.id ?? 'unassigned') ?? [];
      return !taken.some((entry) => overlaps(startMs, endMs, entry.start, entry.end));
    });

    slots.push({
      time,
      startsAt: startsAt.toISOString(),
      available: freeBarbers.length > 0,
      barberIds: freeBarbers.map((chair) => chair.barber?.id).filter((id): id is string => Boolean(id)),
    });
  }

  const anyAvailable = slots.some((slot) => slot.available);

  return {
    dateISO,
    slots,
    closed: false,
    message: anyAvailable
      ? null
      : slots.length === 0
        ? 'No times left on this date. Please choose another day.'
        : 'Every slot on this date is booked. Please choose another day.',
    timezone,
  };
}

/**
 * Confirms a requested start time is still free and, for "Any Barber", picks
 * who will actually take it. Called again at submit time so a slot that was
 * free when the page loaded cannot be double-booked.
 */
export async function resolveSlot(request: {
  dateISO: string;
  time: string;
  durationMinutes: number;
  barberId?: string | null;
  excludeBookingId?: string;
}): Promise<{ ok: true; barberId: string | null; startsAt: string; endsAt: string } | { ok: false; reason: string }> {
  const availability = await getAvailability({
    dateISO: request.dateISO,
    durationMinutes: request.durationMinutes,
    barberId: request.barberId ?? null,
    excludeBookingId: request.excludeBookingId,
  });

  if (availability.closed) {
    return { ok: false, reason: availability.message ?? 'The shop is closed on this date.' };
  }

  const slot = availability.slots.find((entry) => entry.time === request.time);
  if (!slot || !slot.available) {
    return { ok: false, reason: 'That time has just been taken. Please choose another slot.' };
  }

  const startsAt = new Date(slot.startsAt);
  const endsAt = new Date(startsAt.getTime() + request.durationMinutes * 60 * 1000);

  return {
    ok: true,
    // For "Any Barber" the first free barber in display order takes the chair.
    barberId: request.barberId ?? slot.barberIds[0] ?? null,
    startsAt: startsAt.toISOString(),
    endsAt: endsAt.toISOString(),
  };
}
