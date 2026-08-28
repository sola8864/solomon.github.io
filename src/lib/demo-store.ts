import {
  seedBarberSchedules,
  seedBarbers,
  seedCategories,
  seedGallery,
  seedServices,
  seedSettings,
  seedTestimonials,
  seedWorkingHours,
} from './seed-data';
import type {
  Barber,
  BarberSchedule,
  Booking,
  BookingService,
  ContactMessage,
  GalleryImage,
  Service,
  ServiceCategory,
  ShopSettings,
  Testimonial,
  TimeOff,
  WorkingHours,
} from './types';

/**
 * In-memory database used when Supabase is not configured.
 *
 * It makes `npm run dev` work with no setup at all — the public site, the
 * booking flow and the whole admin panel are fully usable — but everything
 * resets when the server restarts. Configure Supabase for real persistence.
 */
interface DemoStore {
  settings: ShopSettings;
  categories: ServiceCategory[];
  services: Service[];
  barbers: Barber[];
  workingHours: WorkingHours[];
  barberSchedules: BarberSchedule[];
  timeOff: TimeOff[];
  bookings: Booking[];
  bookingServices: BookingService[];
  gallery: GalleryImage[];
  testimonials: Testimonial[];
  contactMessages: ContactMessage[];
}

const globalRef = globalThis as typeof globalThis & { __abelDemoStore?: DemoStore };

function createStore(): DemoStore {
  return {
    settings: { ...seedSettings },
    categories: seedCategories.map((row) => ({ ...row })),
    services: seedServices.map((row) => ({ ...row })),
    barbers: seedBarbers.map((row) => ({ ...row })),
    workingHours: seedWorkingHours.map((row) => ({ ...row })),
    barberSchedules: seedBarberSchedules.map((row) => ({ ...row })),
    timeOff: [],
    bookings: [],
    bookingServices: [],
    gallery: seedGallery.map((row) => ({ ...row })),
    testimonials: seedTestimonials.map((row) => ({ ...row })),
    contactMessages: [],
  };
}

/** Survives hot reloads in development so demo bookings do not vanish mid-edit. */
export function demo(): DemoStore {
  if (!globalRef.__abelDemoStore) globalRef.__abelDemoStore = createStore();
  return globalRef.__abelDemoStore;
}

export function demoId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `demo-${Math.random().toString(36).slice(2, 10)}-${Date.now().toString(36)}`;
}

export const bySortOrder = <T extends { sort_order: number }>(a: T, b: T) => a.sort_order - b.sort_order;

export function nextSortOrder(rows: Array<{ sort_order: number }>): number {
  return rows.reduce((max, row) => Math.max(max, row.sort_order), 0) + 1;
}
