import { createAdminSupabase, createReadClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { demo, demoId } from '@/lib/demo-store';
import { generateReference } from '@/lib/format';
import { BLOCKING_STATUSES, type Booking, type BookingStatus, type BookingWithDetails } from '@/lib/types';

const BOOKING_SELECT = '*, barber:barbers (id, name), services:booking_services (*)';

export interface BookingFilters {
  /** Inclusive ISO instant. */
  from?: string;
  /** Exclusive ISO instant. */
  to?: string;
  barberId?: string;
  status?: BookingStatus;
  search?: string;
  limit?: number;
}

export async function listBookings(filters: BookingFilters = {}): Promise<BookingWithDetails[]> {
  const { from, to, barberId, status, search, limit = 500 } = filters;

  if (!isSupabaseConfigured) {
    const store = demo();
    return store.bookings
      .filter((booking) => {
        if (from && booking.starts_at < from) return false;
        if (to && booking.starts_at >= to) return false;
        if (barberId && booking.barber_id !== barberId) return false;
        if (status && booking.status !== status) return false;
        if (search) {
          const haystack =
            `${booking.customer_name} ${booking.customer_email} ${booking.customer_phone} ${booking.reference}`.toLowerCase();
          if (!haystack.includes(search.toLowerCase())) return false;
        }
        return true;
      })
      .sort((a, b) => a.starts_at.localeCompare(b.starts_at))
      .slice(0, limit)
      .map((booking) => hydrateDemoBooking(booking));
  }

  const supabase = createAdminSupabase() ?? (await createReadClient());
  let query = supabase!.from('bookings').select(BOOKING_SELECT).order('starts_at').limit(limit);

  if (from) query = query.gte('starts_at', from);
  if (to) query = query.lt('starts_at', to);
  if (barberId) query = query.eq('barber_id', barberId);
  if (status) query = query.eq('status', status);
  if (search) {
    const term = `%${search}%`;
    query = query.or(
      `customer_name.ilike.${term},customer_email.ilike.${term},customer_phone.ilike.${term},reference.ilike.${term}`,
    );
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as unknown as BookingWithDetails[];
}

function hydrateDemoBooking(booking: Booking): BookingWithDetails {
  const store = demo();
  const barber = store.barbers.find((row) => row.id === booking.barber_id) ?? null;
  return {
    ...booking,
    barber: barber ? { id: barber.id, name: barber.name } : null,
    services: store.bookingServices.filter((row) => row.booking_id === booking.id),
  };
}

export async function getBooking(id: string): Promise<BookingWithDetails | null> {
  if (!isSupabaseConfigured) {
    const booking = demo().bookings.find((row) => row.id === id);
    return booking ? hydrateDemoBooking(booking) : null;
  }

  const supabase = createAdminSupabase() ?? (await createReadClient());
  const { data } = await supabase!.from('bookings').select(BOOKING_SELECT).eq('id', id).maybeSingle();
  return (data as unknown as BookingWithDetails) ?? null;
}

/**
 * Every booking that occupies a chair between two instants. Used both by the
 * availability engine and the admin calendar.
 */
export async function getBusyBookings(
  fromISO: string,
  toISO: string,
  excludeBookingId?: string,
): Promise<Array<Pick<Booking, 'id' | 'barber_id' | 'starts_at' | 'ends_at'>>> {
  if (!isSupabaseConfigured) {
    return demo()
      .bookings.filter(
        (booking) =>
          BLOCKING_STATUSES.includes(booking.status) &&
          booking.id !== excludeBookingId &&
          booking.ends_at > fromISO &&
          booking.starts_at < toISO,
      )
      .map(({ id, barber_id, starts_at, ends_at }) => ({ id, barber_id, starts_at, ends_at }));
  }

  const supabase = createAdminSupabase() ?? (await createReadClient());
  let query = supabase!
    .from('bookings')
    .select('id, barber_id, starts_at, ends_at')
    .in('status', BLOCKING_STATUSES)
    .lt('starts_at', toISO)
    .gt('ends_at', fromISO);

  if (excludeBookingId) query = query.neq('id', excludeBookingId);

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as Array<Pick<Booking, 'id' | 'barber_id' | 'starts_at' | 'ends_at'>>;
}

export interface CreateBookingInput {
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  barber_id: string | null;
  starts_at: string;
  ends_at: string;
  notes: string | null;
  status?: BookingStatus;
  services: Array<{ id: string | null; name: string; price_cents: number; duration_minutes: number }>;
}

export class SlotTakenError extends Error {
  constructor(message = 'That time has just been taken. Please choose another slot.') {
    super(message);
    this.name = 'SlotTakenError';
  }
}

export async function createBooking(input: CreateBookingInput): Promise<BookingWithDetails> {
  const totals = input.services.reduce(
    (acc, service) => ({
      price: acc.price + service.price_cents,
      duration: acc.duration + service.duration_minutes,
    }),
    { price: 0, duration: 0 },
  );

  const bookingRow: Booking = {
    id: demoId(),
    reference: generateReference(),
    customer_name: input.customer_name,
    customer_phone: input.customer_phone,
    customer_email: input.customer_email,
    barber_id: input.barber_id,
    starts_at: input.starts_at,
    ends_at: input.ends_at,
    status: input.status ?? 'confirmed',
    notes: input.notes,
    total_price_cents: totals.price,
    duration_minutes: totals.duration,
    created_at: new Date().toISOString(),
  };

  if (!isSupabaseConfigured) {
    const store = demo();
    const clash = store.bookings.some(
      (booking) =>
        BLOCKING_STATUSES.includes(booking.status) &&
        booking.barber_id === bookingRow.barber_id &&
        booking.barber_id !== null &&
        booking.starts_at < bookingRow.ends_at &&
        booking.ends_at > bookingRow.starts_at,
    );
    if (clash) throw new SlotTakenError();

    store.bookings.push(bookingRow);
    input.services.forEach((service) => {
      store.bookingServices.push({
        id: demoId(),
        booking_id: bookingRow.id,
        service_id: service.id,
        service_name: service.name,
        price_cents: service.price_cents,
        duration_minutes: service.duration_minutes,
      });
    });
    return hydrateDemoBooking(bookingRow);
  }

  const supabase = createAdminSupabase();
  if (!supabase) {
    throw new Error(
      'SUPABASE_SERVICE_ROLE_KEY is not set, so the server cannot write bookings. Add it to .env.local.',
    );
  }

  const { id: _generatedId, ...insertRow } = bookingRow;
  const { data, error } = await supabase.from('bookings').insert(insertRow).select('id').single();

  if (error) {
    // 23P01 is the exclusion constraint that stops two bookings overlapping.
    if (error.code === '23P01') throw new SlotTakenError();
    throw new Error(error.message);
  }

  const bookingId = (data as { id: string }).id;

  if (input.services.length) {
    const { error: servicesError } = await supabase.from('booking_services').insert(
      input.services.map((service) => ({
        booking_id: bookingId,
        service_id: service.id,
        service_name: service.name,
        price_cents: service.price_cents,
        duration_minutes: service.duration_minutes,
      })),
    );
    if (servicesError) {
      // Do not leave a booking without its line items.
      await supabase.from('bookings').delete().eq('id', bookingId);
      throw new Error(servicesError.message);
    }
  }

  const created = await getBooking(bookingId);
  if (!created) throw new Error('Booking was created but could not be read back.');
  return created;
}

export async function updateBooking(
  id: string,
  patch: Partial<Pick<Booking, 'status' | 'notes' | 'starts_at' | 'ends_at' | 'barber_id' | 'customer_name' | 'customer_phone' | 'customer_email'>>,
): Promise<void> {
  if (!isSupabaseConfigured) {
    const store = demo();
    const index = store.bookings.findIndex((booking) => booking.id === id);
    if (index === -1) throw new Error('Booking not found');
    store.bookings[index] = { ...store.bookings[index], ...patch };
    return;
  }

  const supabase = createAdminSupabase() ?? (await createReadClient());
  const { error } = await supabase!.from('bookings').update(patch).eq('id', id);
  if (error) {
    if (error.code === '23P01') throw new SlotTakenError();
    throw new Error(error.message);
  }
}

export async function deleteBooking(id: string): Promise<void> {
  if (!isSupabaseConfigured) {
    const store = demo();
    store.bookings = store.bookings.filter((booking) => booking.id !== id);
    store.bookingServices = store.bookingServices.filter((row) => row.booking_id !== id);
    return;
  }
  const supabase = createAdminSupabase() ?? (await createReadClient());
  const { error } = await supabase!.from('bookings').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
