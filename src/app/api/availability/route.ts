import { NextResponse } from 'next/server';
import { getAvailability } from '@/lib/availability';
import { getServicesByIds } from '@/lib/data/services';

export const dynamic = 'force-dynamic';

/**
 * GET /api/availability?date=2025-06-12&services=id,id&barber=id
 *
 * Returns every start time on that date and whether it can still take the full
 * length of the chosen services.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const date = url.searchParams.get('date') ?? '';
  const serviceIds = (url.searchParams.get('services') ?? '').split(',').filter(Boolean);
  const barberId = url.searchParams.get('barber');

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: 'A valid date is required.' }, { status: 400 });
  }
  if (serviceIds.length === 0) {
    return NextResponse.json({ error: 'Choose at least one service first.' }, { status: 400 });
  }

  const services = await getServicesByIds(serviceIds);
  if (services.length === 0) {
    return NextResponse.json({ error: 'Those services are no longer available.' }, { status: 400 });
  }

  const durationMinutes = services.reduce((total, service) => total + service.duration_minutes, 0);
  const availability = await getAvailability({
    dateISO: date,
    durationMinutes,
    barberId: barberId && barberId !== 'any' ? barberId : null,
  });

  return NextResponse.json({ ...availability, durationMinutes });
}
