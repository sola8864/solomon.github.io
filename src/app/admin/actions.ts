'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth';
import type { ActionState } from '@/lib/action-state';
import { parsePriceToCents } from '@/lib/format';
import { zonedToUtc } from '@/lib/time';
import { resolveSlot } from '@/lib/availability';
import { getSettings, updateSettings } from '@/lib/data/settings';
import { deleteCategory, deleteService, getServicesByIds, saveCategory, saveService } from '@/lib/data/services';
import { deleteBarber, saveBarber } from '@/lib/data/barbers';
import {
  addTimeOff,
  deleteTimeOff,
  saveBarberSchedules,
  saveWorkingHours,
} from '@/lib/data/availability';
import { deleteGalleryImage, reorderGallery, saveGalleryImage } from '@/lib/data/gallery';
import { deleteTestimonial, saveTestimonial } from '@/lib/data/testimonials';
import { markContactMessageRead } from '@/lib/data/contact';
import {
  createBooking,
  deleteBooking,
  SlotTakenError,
  updateBooking,
} from '@/lib/data/bookings';
import { BOOKING_STATUSES, type BookingStatus } from '@/lib/types';

// --- helpers ---------------------------------------------------------------

const str = (form: FormData, key: string) => String(form.get(key) ?? '').trim();
const optional = (form: FormData, key: string) => str(form, key) || null;
const bool = (form: FormData, key: string) => form.get(key) === 'on' || form.get(key) === 'true';
const int = (form: FormData, key: string, fallback = 0) => {
  const value = Number.parseInt(str(form, key), 10);
  return Number.isFinite(value) ? value : fallback;
};

/** Wraps an action so every failure comes back as a message instead of a crash. */
async function run(paths: string[], work: () => Promise<string>): Promise<ActionState> {
  await requireAdmin();
  try {
    const message = await work();
    paths.forEach((path) => revalidatePath(path));
    return { ok: true, message };
  } catch (error) {
    console.error('[admin action]', error);
    return { ok: false, error: error instanceof Error ? error.message : 'Something went wrong.' };
  }
}

// --- services ---------------------------------------------------------------

export async function saveServiceAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  return run(['/admin/services', '/services', '/', '/booking'], async () => {
    const name = str(form, 'name');
    if (!name) throw new Error('A service needs a name.');

    await saveService({
      id: optional(form, 'id') ?? undefined,
      category_id: optional(form, 'category_id'),
      name,
      description: optional(form, 'description'),
      price_cents: parsePriceToCents(str(form, 'price')),
      duration_minutes: Math.max(5, int(form, 'duration_minutes', 30)),
      image_url: optional(form, 'image_url'),
      is_active: bool(form, 'is_active'),
      is_featured: bool(form, 'is_featured'),
      sort_order: int(form, 'sort_order'),
    });

    return `“${name}” saved.`;
  });
}

export async function deleteServiceAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  return run(['/admin/services', '/services', '/', '/booking'], async () => {
    await deleteService(str(form, 'id'));
    return 'Service deleted.';
  });
}

export async function saveCategoryAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  return run(['/admin/services', '/services', '/booking'], async () => {
    const name = str(form, 'name');
    if (!name) throw new Error('A category needs a name.');

    await saveCategory({
      id: optional(form, 'id') ?? undefined,
      name,
      description: optional(form, 'description'),
      sort_order: int(form, 'sort_order'),
    });

    return `“${name}” saved.`;
  });
}

export async function deleteCategoryAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  return run(['/admin/services', '/services', '/booking'], async () => {
    await deleteCategory(str(form, 'id'));
    return 'Category deleted. Its services are still there, without a category.';
  });
}

// --- barbers -----------------------------------------------------------------

export async function saveBarberAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  return run(['/admin/barbers', '/barbers', '/booking'], async () => {
    const name = str(form, 'name');
    if (!name) throw new Error('A barber needs a name.');

    await saveBarber({
      id: optional(form, 'id') ?? undefined,
      name,
      specialty: optional(form, 'specialty'),
      bio: optional(form, 'bio'),
      photo_url: optional(form, 'photo_url'),
      years_experience: str(form, 'years_experience') ? int(form, 'years_experience') : null,
      is_active: bool(form, 'is_active'),
      sort_order: int(form, 'sort_order'),
    });

    return `“${name}” saved.`;
  });
}

export async function deleteBarberAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  return run(['/admin/barbers', '/barbers', '/booking'], async () => {
    await deleteBarber(str(form, 'id'));
    return 'Barber removed.';
  });
}

// --- hours and availability ----------------------------------------------------

export async function saveWorkingHoursAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  return run(['/admin/hours', '/', '/contact', '/booking'], async () => {
    const rows = Array.from({ length: 7 }, (_, day) => ({
      day_of_week: day,
      opens_at: str(form, `opens_at_${day}`) || '09:00',
      closes_at: str(form, `closes_at_${day}`) || '19:00',
      is_closed: bool(form, `is_closed_${day}`),
    }));

    const broken = rows.find((row) => !row.is_closed && row.closes_at <= row.opens_at);
    if (broken) throw new Error('Closing time has to be after opening time.');

    await saveWorkingHours(rows);
    return 'Opening hours updated.';
  });
}

export async function saveBarberScheduleAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  return run(['/admin/hours', '/booking'], async () => {
    const barberId = str(form, 'barber_id');
    if (!barberId) throw new Error('Pick a barber first.');

    await saveBarberSchedules(
      Array.from({ length: 7 }, (_, day) => ({
        barber_id: barberId,
        day_of_week: day,
        starts_at: str(form, `starts_at_${day}`) || '09:00',
        ends_at: str(form, `ends_at_${day}`) || '19:00',
        is_working: bool(form, `is_working_${day}`),
      })),
    );

    return 'Schedule updated.';
  });
}

export async function addTimeOffAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  return run(['/admin/hours', '/booking'], async () => {
    const startsOn = str(form, 'starts_on');
    const endsOn = str(form, 'ends_on') || startsOn;
    if (!startsOn) throw new Error('Pick a start date.');
    if (endsOn < startsOn) throw new Error('The end date cannot be before the start date.');

    const barberId = str(form, 'barber_id');
    await addTimeOff({
      barber_id: barberId && barberId !== 'shop' ? barberId : null,
      starts_on: startsOn,
      ends_on: endsOn,
      reason: optional(form, 'reason'),
    });

    return 'Time off added.';
  });
}

export async function deleteTimeOffAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  return run(['/admin/hours', '/booking'], async () => {
    await deleteTimeOff(str(form, 'id'));
    return 'Time off removed.';
  });
}

// --- gallery -------------------------------------------------------------------

export async function saveGalleryImageAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  return run(['/admin/gallery', '/gallery', '/'], async () => {
    const url = str(form, 'url');
    if (!url) throw new Error('An image needs a file or a URL.');

    await saveGalleryImage({
      id: optional(form, 'id') ?? undefined,
      url,
      storage_path: optional(form, 'storage_path'),
      caption: optional(form, 'caption'),
      alt_text: str(form, 'alt_text') || 'Haircut at Abel Barbershop',
      is_published: bool(form, 'is_published'),
      sort_order: int(form, 'sort_order'),
    });

    return 'Image saved.';
  });
}

export async function deleteGalleryImageAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  return run(['/admin/gallery', '/gallery', '/'], async () => {
    await deleteGalleryImage(str(form, 'id'));
    return 'Image deleted.';
  });
}

export async function reorderGalleryAction(orderedIds: string[]): Promise<ActionState> {
  return run(['/admin/gallery', '/gallery', '/'], async () => {
    await reorderGallery(orderedIds);
    return 'Order saved.';
  });
}

// --- testimonials ----------------------------------------------------------------

export async function saveTestimonialAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  return run(['/admin/testimonials', '/'], async () => {
    const author = str(form, 'author_name');
    const quote = str(form, 'quote');
    if (!author || !quote) throw new Error('A review needs a name and a quote.');

    await saveTestimonial({
      id: optional(form, 'id') ?? undefined,
      author_name: author,
      quote,
      rating: Math.min(5, Math.max(1, int(form, 'rating', 5))),
      service_label: optional(form, 'service_label'),
      is_published: bool(form, 'is_published'),
      sort_order: int(form, 'sort_order'),
    });

    return 'Review saved.';
  });
}

export async function deleteTestimonialAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  return run(['/admin/testimonials', '/'], async () => {
    await deleteTestimonial(str(form, 'id'));
    return 'Review deleted.';
  });
}

// --- settings -----------------------------------------------------------------------

export async function saveSettingsAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  return run(['/admin/settings', '/', '/contact', '/about', '/booking'], async () => {
    await updateSettings({
      shop_name: str(form, 'shop_name'),
      tagline: str(form, 'tagline'),
      hero_heading: str(form, 'hero_heading'),
      hero_subheading: str(form, 'hero_subheading'),
      hero_image_url: optional(form, 'hero_image_url'),
      about_heading: str(form, 'about_heading'),
      about_body: String(form.get('about_body') ?? ''),
      address_line1: str(form, 'address_line1'),
      address_line2: str(form, 'address_line2'),
      city: str(form, 'city'),
      postcode: str(form, 'postcode'),
      country: str(form, 'country'),
      phone: str(form, 'phone'),
      email: str(form, 'email'),
      maps_embed_url: optional(form, 'maps_embed_url'),
      instagram_url: optional(form, 'instagram_url'),
      facebook_url: optional(form, 'facebook_url'),
      tiktok_url: optional(form, 'tiktok_url'),
      whatsapp_url: optional(form, 'whatsapp_url'),
      booking_slot_minutes: Math.max(5, int(form, 'booking_slot_minutes', 15)),
      booking_lead_hours: Math.max(0, int(form, 'booking_lead_hours', 2)),
      booking_horizon_days: Math.max(1, int(form, 'booking_horizon_days', 60)),
      currency_symbol: str(form, 'currency_symbol') || '£',
      timezone: str(form, 'timezone') || 'Europe/London',
    });

    return 'Settings saved.';
  });
}

// --- bookings --------------------------------------------------------------------------

export async function createBookingAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();

  try {
    const serviceIds = form.getAll('service_ids').map(String).filter(Boolean);
    if (serviceIds.length === 0) throw new Error('Choose at least one service.');

    const services = await getServicesByIds(serviceIds);
    if (services.length === 0) throw new Error('Those services no longer exist.');

    const duration = services.reduce((total, service) => total + service.duration_minutes, 0);
    const date = str(form, 'date');
    const time = str(form, 'time');
    if (!date || !time) throw new Error('Pick a date and a time.');

    const barberId = optional(form, 'barber_id');
    const settings = await getSettings();

    // Staff can book outside the published grid (a walk-in at closing time, for
    // example), so only the clash check is enforced here.
    const slot = await resolveSlot({ dateISO: date, time, durationMinutes: duration, barberId });
    const startsAt = slot.ok ? slot.startsAt : zonedToUtc(date, time, settings.timezone).toISOString();
    const endsAt = slot.ok
      ? slot.endsAt
      : new Date(new Date(startsAt).getTime() + duration * 60000).toISOString();

    await createBooking({
      customer_name: str(form, 'customer_name'),
      customer_phone: str(form, 'customer_phone'),
      customer_email: str(form, 'customer_email'),
      barber_id: slot.ok ? slot.barberId : barberId,
      starts_at: startsAt,
      ends_at: endsAt,
      notes: optional(form, 'notes'),
      status: (str(form, 'status') || 'confirmed') as BookingStatus,
      services: services.map((service) => ({
        id: service.id,
        name: service.name,
        price_cents: service.price_cents,
        duration_minutes: service.duration_minutes,
      })),
    });

    revalidatePath('/admin');
    revalidatePath('/admin/appointments');
    return { ok: true, message: 'Booking added.' };
  } catch (error) {
    const message =
      error instanceof SlotTakenError
        ? 'That barber already has a booking overlapping this time.'
        : error instanceof Error
          ? error.message
          : 'Could not save the booking.';
    return { ok: false, error: message };
  }
}

export async function updateBookingAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin();

  try {
    const id = str(form, 'id');
    if (!id) throw new Error('Missing booking.');

    const status = str(form, 'status') as BookingStatus;
    if (!BOOKING_STATUSES.includes(status)) throw new Error('Unknown status.');

    await updateBooking(id, { status, notes: optional(form, 'notes') });

    revalidatePath('/admin');
    revalidatePath('/admin/appointments');
    return { ok: true, message: 'Booking updated.' };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'Could not update the booking.',
    };
  }
}

export async function setBookingStatusAction(id: string, status: BookingStatus): Promise<ActionState> {
  return run(['/admin', '/admin/appointments'], async () => {
    await updateBooking(id, { status });
    return 'Status updated.';
  });
}

export async function deleteBookingAction(_prev: ActionState, form: FormData): Promise<ActionState> {
  return run(['/admin', '/admin/appointments'], async () => {
    await deleteBooking(str(form, 'id'));
    return 'Booking deleted.';
  });
}

// --- contact messages --------------------------------------------------------------------

export async function toggleMessageReadAction(id: string, isRead: boolean): Promise<ActionState> {
  return run(['/admin/messages'], async () => {
    await markContactMessageRead(id, isRead);
    return isRead ? 'Marked as read.' : 'Marked as unread.';
  });
}
