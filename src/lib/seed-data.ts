import type {
  Barber,
  BarberSchedule,
  GalleryImage,
  Service,
  ServiceCategory,
  ShopSettings,
  Testimonial,
  WorkingHours,
} from './types';

/**
 * Canonical starter content for Abel Barbershop.
 *
 * It is used in two places:
 *  - `supabase/seed.sql` loads the same rows into Postgres (ids match, so the
 *    two never drift apart);
 *  - when Supabase is not configured the app serves these rows directly, so
 *    `npm run dev` shows a complete site with zero setup.
 */

export const seedSettings: ShopSettings = {
  id: 1,
  shop_name: 'Abel Barbershop',
  tagline: 'Sharp. Classic. Precise.',
  hero_heading: 'ABEL BARBERSHOP',
  hero_subheading:
    'A premium grooming lounge where the classic cut meets a modern edge. Walk in sharp, walk out sharper.',
  hero_image_url: null,
  about_heading: 'A cut above, since day one',
  about_body:
    'Abel Barbershop was built on a simple idea: a haircut should never feel rushed. Every chair in the room is a private appointment — hot towels, straight razors, and barbers who have spent years learning the difference between a good fade and a perfect one.\n\nWe blend old-school craft with a modern eye. Whether it is a sharp skin fade, a full beard sculpt, or a traditional hot towel shave, you get the same thing every time: unhurried attention and a finish that holds all week.',
  address_line1: '42 Kingsway',
  address_line2: 'Ground Floor',
  city: 'London',
  postcode: 'WC2B 6EN',
  country: 'United Kingdom',
  phone: '+44 20 7946 0321',
  email: 'hello@abelbarbershop.com',
  maps_embed_url:
    'https://www.google.com/maps?q=Kingsway,London&output=embed',
  instagram_url: 'https://instagram.com',
  facebook_url: 'https://facebook.com',
  tiktok_url: null,
  whatsapp_url: null,
  booking_slot_minutes: 15,
  booking_lead_hours: 2,
  booking_horizon_days: 60,
  timezone: 'Europe/London',
  currency_code: 'GBP',
  currency_symbol: '£',
};

export const seedCategories: ServiceCategory[] = [
  { id: 'c1000000-0000-4000-8000-000000000001', name: 'Haircuts', slug: 'haircuts', description: 'Precision cuts finished with a hot towel and styling.', sort_order: 1 },
  { id: 'c1000000-0000-4000-8000-000000000002', name: 'Beard Grooming', slug: 'beard-grooming', description: 'Shaping, lining and conditioning for every beard length.', sort_order: 2 },
  { id: 'c1000000-0000-4000-8000-000000000003', name: 'Shaves', slug: 'shaves', description: 'Traditional straight razor work, taken slowly.', sort_order: 3 },
  { id: 'c1000000-0000-4000-8000-000000000004', name: 'Combos', slug: 'combos', description: 'The full chair. Cut and beard in one sitting.', sort_order: 4 },
  { id: 'c1000000-0000-4000-8000-000000000005', name: 'Kids', slug: 'kids', description: 'Patient cuts for under-12s.', sort_order: 5 },
  { id: 'c1000000-0000-4000-8000-000000000006', name: 'Colour & Treatments', slug: 'colour-treatments', description: 'Grey blending, tints and scalp care.', sort_order: 6 },
];

export const seedServices: Service[] = [
  { id: 'a1000000-0000-4000-8000-000000000001', category_id: seedCategories[0].id, name: 'Classic Haircut', description: 'Scissor and clipper cut tailored to your head shape, finished with a hot towel and styling.', price_cents: 2800, duration_minutes: 45, image_url: null, is_active: true, is_featured: true, sort_order: 1 },
  { id: 'a1000000-0000-4000-8000-000000000002', category_id: seedCategories[0].id, name: 'Skin Fade', description: 'A razor-clean fade from skin through to length, blended by hand for a seamless gradient.', price_cents: 3200, duration_minutes: 45, image_url: null, is_active: true, is_featured: true, sort_order: 2 },
  { id: 'a1000000-0000-4000-8000-000000000003', category_id: seedCategories[0].id, name: 'Scissor Cut & Style', description: 'All-scissor work for longer hair, with texture through the top and a blow-dry finish.', price_cents: 3000, duration_minutes: 45, image_url: null, is_active: true, is_featured: false, sort_order: 3 },
  { id: 'a1000000-0000-4000-8000-000000000004', category_id: seedCategories[0].id, name: 'Buzz Cut', description: 'One length all over, edged up around the ears and neckline.', price_cents: 1800, duration_minutes: 25, image_url: null, is_active: true, is_featured: false, sort_order: 4 },

  { id: 'a1000000-0000-4000-8000-000000000005', category_id: seedCategories[1].id, name: 'Beard Trim & Shape', description: 'Clipper work, razor lines and a beard oil finish to hold the shape.', price_cents: 1800, duration_minutes: 30, image_url: null, is_active: true, is_featured: true, sort_order: 1 },
  { id: 'a1000000-0000-4000-8000-000000000006', category_id: seedCategories[1].id, name: 'Beard Sculpt & Hot Towel', description: 'A full reshape with hot towels, steam and a conditioning treatment.', price_cents: 2500, duration_minutes: 40, image_url: null, is_active: true, is_featured: false, sort_order: 2 },
  { id: 'a1000000-0000-4000-8000-000000000007', category_id: seedCategories[1].id, name: 'Line Up', description: 'Sharp razor edge-up on the hairline and beard between appointments.', price_cents: 1200, duration_minutes: 20, image_url: null, is_active: true, is_featured: false, sort_order: 3 },

  { id: 'a1000000-0000-4000-8000-000000000008', category_id: seedCategories[2].id, name: 'Hot Towel Shave', description: 'The traditional ritual: hot towels, pre-shave oil, straight razor and a cold finish.', price_cents: 3000, duration_minutes: 45, image_url: null, is_active: true, is_featured: true, sort_order: 1 },
  { id: 'a1000000-0000-4000-8000-000000000009', category_id: seedCategories[2].id, name: 'Head Shave', description: 'A full straight razor head shave, finished with balm.', price_cents: 2800, duration_minutes: 40, image_url: null, is_active: true, is_featured: false, sort_order: 2 },

  { id: 'a1000000-0000-4000-8000-000000000010', category_id: seedCategories[3].id, name: 'Haircut & Beard Trim', description: 'Our most booked combination. A full cut followed by a shaped and oiled beard.', price_cents: 4200, duration_minutes: 70, image_url: null, is_active: true, is_featured: true, sort_order: 1 },
  { id: 'a1000000-0000-4000-8000-000000000011', category_id: seedCategories[3].id, name: 'The Abel Full Service', description: 'Cut, beard sculpt, hot towel shave finish, scalp massage and styling. Ninety unhurried minutes.', price_cents: 6500, duration_minutes: 90, image_url: null, is_active: true, is_featured: false, sort_order: 2 },

  { id: 'a1000000-0000-4000-8000-000000000012', category_id: seedCategories[4].id, name: 'Kids Cut (Under 12)', description: 'A patient, unhurried cut for younger clients.', price_cents: 1800, duration_minutes: 30, image_url: null, is_active: true, is_featured: false, sort_order: 1 },

  { id: 'a1000000-0000-4000-8000-000000000013', category_id: seedCategories[5].id, name: 'Grey Blending', description: 'Subtle colour that softens grey without changing your natural tone.', price_cents: 2500, duration_minutes: 40, image_url: null, is_active: true, is_featured: false, sort_order: 1 },
  { id: 'a1000000-0000-4000-8000-000000000014', category_id: seedCategories[5].id, name: 'Beard Colour', description: 'Even tone through the beard, matched to your hair.', price_cents: 2000, duration_minutes: 30, image_url: null, is_active: true, is_featured: false, sort_order: 2 },
];

export const seedBarbers: Barber[] = [
  { id: 'b1000000-0000-4000-8000-000000000001', name: 'Abel Mensah', slug: 'abel-mensah', specialty: 'Skin fades & classic cuts', bio: 'Abel opened the shop after twelve years behind the chair across London. He is quickest with a clipper and slowest to rush a fade.', photo_url: null, years_experience: 15, is_active: true, sort_order: 1 },
  { id: 'b1000000-0000-4000-8000-000000000002', name: 'Marcus Reid', slug: 'marcus-reid', specialty: 'Straight razor & hot towel shaves', bio: 'Trained in traditional barbering, Marcus treats every shave as a ritual. Ask him about the cold finish.', photo_url: null, years_experience: 9, is_active: true, sort_order: 2 },
  { id: 'b1000000-0000-4000-8000-000000000003', name: 'Dani Okoye', slug: 'dani-okoye', specialty: 'Textured & curly hair', bio: 'Dani specialises in curl patterns and textured crops, with an eye for shape that grows out well.', photo_url: null, years_experience: 7, is_active: true, sort_order: 3 },
  { id: 'b1000000-0000-4000-8000-000000000004', name: 'Yusuf Kaya', slug: 'yusuf-kaya', specialty: 'Beard sculpting & colour', bio: 'Beard work is Yusuf’s craft — shaping, colour matching and treatments that keep the line sharp for weeks.', photo_url: null, years_experience: 11, is_active: true, sort_order: 4 },
];

export const seedWorkingHours: WorkingHours[] = [
  { day_of_week: 0, opens_at: '10:00', closes_at: '16:00', is_closed: true },
  { day_of_week: 1, opens_at: '09:00', closes_at: '19:00', is_closed: false },
  { day_of_week: 2, opens_at: '09:00', closes_at: '19:00', is_closed: false },
  { day_of_week: 3, opens_at: '09:00', closes_at: '20:00', is_closed: false },
  { day_of_week: 4, opens_at: '09:00', closes_at: '20:00', is_closed: false },
  { day_of_week: 5, opens_at: '09:00', closes_at: '20:00', is_closed: false },
  { day_of_week: 6, opens_at: '08:00', closes_at: '18:00', is_closed: false },
];

export const seedBarberSchedules: BarberSchedule[] = seedBarbers.flatMap((barber, barberIndex) =>
  seedWorkingHours.map((hours) => ({
    id: `d100000${barberIndex}-0000-4000-8000-00000000000${hours.day_of_week}`,
    barber_id: barber.id,
    day_of_week: hours.day_of_week,
    starts_at: hours.opens_at,
    ends_at: hours.closes_at,
    // Everyone takes one weekday off, staggered so the shop is always covered.
    is_working: !hours.is_closed && hours.day_of_week !== [2, 3, 1, 4][barberIndex],
  })),
);

export const seedTestimonials: Testimonial[] = [
  { id: 'e1000000-0000-4000-8000-000000000001', author_name: 'James O.', quote: 'Best fade I have had in London, full stop. Abel took his time and talked me through the whole thing. Three weeks later it still sits right.', rating: 5, service_label: 'Skin Fade', is_published: true, sort_order: 1 },
  { id: 'e1000000-0000-4000-8000-000000000002', author_name: 'Tunde A.', quote: 'The hot towel shave is worth it on its own. Proper old-school service, no rushing, and the shop feels like somewhere you want to sit for an hour.', rating: 5, service_label: 'Hot Towel Shave', is_published: true, sort_order: 2 },
  { id: 'e1000000-0000-4000-8000-000000000003', author_name: 'Chris D.', quote: 'Dani understood my curls in about four seconds, which is more than the last three barbers managed. Booked in every month now.', rating: 5, service_label: 'Scissor Cut & Style', is_published: true, sort_order: 3 },
  { id: 'e1000000-0000-4000-8000-000000000004', author_name: 'Sam P.', quote: 'Booked online at midnight, got a confirmation straight away, walked in the next morning. Beard has never looked this tidy.', rating: 5, service_label: 'Beard Sculpt & Hot Towel', is_published: true, sort_order: 4 },
  { id: 'e1000000-0000-4000-8000-000000000005', author_name: 'Michael R.', quote: 'Took my son for his first proper cut. They were brilliant with him and he has not stopped checking the mirror since.', rating: 5, service_label: 'Kids Cut', is_published: true, sort_order: 5 },
];

/**
 * Placeholder artwork ships in /public so the gallery looks composed before the
 * client uploads a single photo. Replace from the admin panel.
 */
export const seedGallery: GalleryImage[] = Array.from({ length: 9 }, (_, index) => ({
  id: `f1000000-0000-4000-8000-00000000000${index + 1}`,
  url: `/gallery/placeholder-${index + 1}.svg`,
  storage_path: null,
  caption: [
    'Skin fade, textured top',
    'Classic side part',
    'Hot towel shave',
    'Beard sculpt & line up',
    'The chairs',
    'Low taper, curly crop',
    'Straight razor detail',
    'Front of house',
    'Buzz cut & beard blend',
  ][index],
  alt_text: [
    'Close-up of a freshly cut skin fade with a textured top',
    'A classic side part styled with a matte finish',
    'A barber applying a hot towel before a straight razor shave',
    'A sharply lined and sculpted beard',
    'Leather barber chairs under warm shop lighting',
    'A low taper cut on curly hair',
    'A straight razor detailing a neckline',
    'The shop front counter and mirrors',
    'A buzz cut blended into a full beard',
  ][index],
  sort_order: index + 1,
  is_published: true,
}));
