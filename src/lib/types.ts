export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no_show';

export const BOOKING_STATUSES: BookingStatus[] = [
  'pending',
  'confirmed',
  'completed',
  'cancelled',
  'no_show',
];

/** Statuses that occupy a slot in the calendar. */
export const BLOCKING_STATUSES: BookingStatus[] = ['pending', 'confirmed', 'completed'];

export interface ShopSettings {
  id: number;
  shop_name: string;
  tagline: string;
  hero_heading: string;
  hero_subheading: string;
  hero_image_url: string | null;
  about_heading: string;
  about_body: string;
  address_line1: string;
  address_line2: string;
  city: string;
  postcode: string;
  country: string;
  phone: string;
  email: string;
  maps_embed_url: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
  tiktok_url: string | null;
  whatsapp_url: string | null;
  booking_slot_minutes: number;
  booking_lead_hours: number;
  booking_horizon_days: number;
  timezone: string;
  currency_code: string;
  currency_symbol: string;
}

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
}

export interface Service {
  id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  price_cents: number;
  duration_minutes: number;
  image_url: string | null;
  is_active: boolean;
  is_featured: boolean;
  sort_order: number;
}

export interface ServiceWithCategory extends Service {
  category: ServiceCategory | null;
}

export interface Barber {
  id: string;
  name: string;
  slug: string;
  specialty: string | null;
  bio: string | null;
  photo_url: string | null;
  years_experience: number | null;
  is_active: boolean;
  sort_order: number;
}

export interface WorkingHours {
  day_of_week: number; // 0 = Sunday .. 6 = Saturday
  opens_at: string; // 'HH:MM'
  closes_at: string; // 'HH:MM'
  is_closed: boolean;
}

export interface BarberSchedule {
  id: string;
  barber_id: string;
  day_of_week: number;
  starts_at: string;
  ends_at: string;
  is_working: boolean;
}

export interface TimeOff {
  id: string;
  barber_id: string | null; // null = the whole shop is closed
  starts_on: string; // 'YYYY-MM-DD'
  ends_on: string;
  reason: string | null;
}

export interface BookingService {
  id: string;
  booking_id: string;
  service_id: string | null;
  service_name: string;
  price_cents: number;
  duration_minutes: number;
}

export interface Booking {
  id: string;
  reference: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  barber_id: string | null;
  starts_at: string; // ISO
  ends_at: string;
  status: BookingStatus;
  notes: string | null;
  total_price_cents: number;
  duration_minutes: number;
  created_at: string;
}

export interface BookingWithDetails extends Booking {
  barber: Pick<Barber, 'id' | 'name'> | null;
  services: BookingService[];
}

export interface GalleryImage {
  id: string;
  url: string;
  storage_path: string | null;
  caption: string | null;
  alt_text: string;
  sort_order: number;
  is_published: boolean;
}

export interface Testimonial {
  id: string;
  author_name: string;
  quote: string;
  rating: number;
  service_label: string | null;
  is_published: boolean;
  sort_order: number;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface TimeSlot {
  /** 'HH:MM' in the shop's timezone. */
  time: string;
  /** ISO instant the appointment would start at. */
  startsAt: string;
  available: boolean;
  /** Barbers who are free for the whole appointment at this time. */
  barberIds: string[];
}
