import { NextResponse } from 'next/server';
import { bookingSchema, fieldErrors } from '@/lib/validation';
import { getServicesByIds } from '@/lib/data/services';
import { createBooking, SlotTakenError } from '@/lib/data/bookings';
import { getSettings } from '@/lib/data/settings';
import { resolveSlot } from '@/lib/availability';
import { sendBookingConfirmation } from '@/lib/email';
import { clientKey, rateLimit } from '@/lib/rate-limit';
import { formatLongDate, formatTime12h, zonedParts } from '@/lib/time';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  if (!rateLimit(clientKey(request, 'booking'), 8, 15 * 60 * 1000)) {
    return NextResponse.json(
      { error: 'Too many booking attempts. Please call the shop and we will sort you out.' },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const parsed = bookingSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Please check the highlighted fields.', errors: fieldErrors(parsed.error) },
      { status: 422 },
    );
  }

  const payload = parsed.data;
  const services = await getServicesByIds(payload.serviceIds);

  if (services.length !== payload.serviceIds.length) {
    return NextResponse.json(
      { error: 'One of those services is no longer available. Please pick again.' },
      { status: 409 },
    );
  }

  const durationMinutes = services.reduce((total, service) => total + service.duration_minutes, 0);

  // Re-check availability at submit time: the slot may have gone while the
  // customer was filling in their details.
  const slot = await resolveSlot({
    dateISO: payload.date,
    time: payload.time,
    durationMinutes,
    barberId: payload.barberId ?? null,
  });

  if (!slot.ok) {
    return NextResponse.json({ error: slot.reason }, { status: 409 });
  }

  try {
    const booking = await createBooking({
      customer_name: payload.name,
      customer_phone: payload.phone,
      customer_email: payload.email,
      barber_id: slot.barberId,
      starts_at: slot.startsAt,
      ends_at: slot.endsAt,
      notes: payload.notes ? payload.notes : null,
      services: services.map((service) => ({
        id: service.id,
        name: service.name,
        price_cents: service.price_cents,
        duration_minutes: service.duration_minutes,
      })),
    });

    const settings = await getSettings();

    // Email must never block the confirmation the customer is waiting on.
    const emailSent = await sendBookingConfirmation(booking, settings).catch((error) => {
      console.error('[booking] Confirmation email failed:', error);
      return false;
    });

    const parts = zonedParts(booking.starts_at, settings.timezone);

    return NextResponse.json({
      ok: true,
      emailSent,
      booking: {
        reference: booking.reference,
        dateLabel: formatLongDate(parts.dateISO, settings.timezone),
        timeLabel: formatTime12h(parts.time),
        barberName: booking.barber?.name ?? 'Any available barber',
        totalCents: booking.total_price_cents,
        durationMinutes: booking.duration_minutes,
        services: booking.services.map((service) => service.service_name),
        customerEmail: booking.customer_email,
      },
    });
  } catch (error) {
    if (error instanceof SlotTakenError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    console.error('[booking] Failed to create booking:', error);
    return NextResponse.json(
      { error: 'We could not save your booking. Please try again or call the shop.' },
      { status: 500 },
    );
  }
}
