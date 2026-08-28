/**
 * Regenerates `supabase/seed.sql` from the canonical seed data in
 * `src/lib/seed-data.ts`, so the SQL the client runs against Supabase and the
 * demo-mode content can never drift apart.
 *
 *   npm run seed:sql
 */
import { writeFileSync } from 'node:fs';
import {
  seedBarberSchedules,
  seedBarbers,
  seedCategories,
  seedGallery,
  seedServices,
  seedSettings,
  seedTestimonials,
  seedWorkingHours,
} from '../src/lib/seed-data.ts';

const q = (value: string | number | boolean | null | undefined): string => {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'number') return String(value);
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  return `'${value.replace(/'/g, "''")}'`;
};

const row = (values: Array<string | number | boolean | null | undefined>) =>
  `  (${values.map(q).join(', ')})`;

const insert = (
  table: string,
  columns: string[],
  rows: Array<Array<string | number | boolean | null | undefined>>,
  conflict = 'id',
) =>
  [
    `insert into public.${table} (${columns.join(', ')}) values`,
    rows.map(row).join(',\n'),
    `on conflict (${conflict}) do update set`,
    columns
      .filter((column) => !conflict.split(', ').includes(column))
      .map((column) => `  ${column} = excluded.${column}`)
      .join(',\n'),
    ';',
  ].join('\n');

const blocks: string[] = [
  `-- ===========================================================================
--  Abel Barbershop — starter content
--
--  GENERATED FILE — do not edit by hand.
--  Edit src/lib/seed-data.ts and run \`npm run seed:sql\`.
--
--  Run supabase/schema.sql first, then run this. It is safe to re-run: rows are
--  upserted by id, so your own edits to *other* rows are left alone.
-- ===========================================================================`,

  insert(
    'shop_settings',
    [
      'id', 'shop_name', 'tagline', 'hero_heading', 'hero_subheading', 'about_heading', 'about_body',
      'address_line1', 'address_line2', 'city', 'postcode', 'country', 'phone', 'email',
      'maps_embed_url', 'instagram_url', 'facebook_url', 'booking_slot_minutes', 'booking_lead_hours',
      'booking_horizon_days', 'timezone', 'currency_code', 'currency_symbol',
    ],
    [[
      1, seedSettings.shop_name, seedSettings.tagline, seedSettings.hero_heading,
      seedSettings.hero_subheading, seedSettings.about_heading, seedSettings.about_body,
      seedSettings.address_line1, seedSettings.address_line2, seedSettings.city,
      seedSettings.postcode, seedSettings.country, seedSettings.phone, seedSettings.email,
      seedSettings.maps_embed_url, seedSettings.instagram_url, seedSettings.facebook_url,
      seedSettings.booking_slot_minutes, seedSettings.booking_lead_hours,
      seedSettings.booking_horizon_days, seedSettings.timezone, seedSettings.currency_code,
      seedSettings.currency_symbol,
    ]],
  ),

  insert(
    'service_categories',
    ['id', 'name', 'slug', 'description', 'sort_order'],
    seedCategories.map((category) => [
      category.id, category.name, category.slug, category.description, category.sort_order,
    ]),
  ),

  insert(
    'services',
    ['id', 'category_id', 'name', 'description', 'price_cents', 'duration_minutes', 'is_active', 'is_featured', 'sort_order'],
    seedServices.map((service) => [
      service.id, service.category_id, service.name, service.description, service.price_cents,
      service.duration_minutes, service.is_active, service.is_featured, service.sort_order,
    ]),
  ),

  insert(
    'barbers',
    ['id', 'name', 'slug', 'specialty', 'bio', 'years_experience', 'is_active', 'sort_order'],
    seedBarbers.map((barber) => [
      barber.id, barber.name, barber.slug, barber.specialty, barber.bio, barber.years_experience,
      barber.is_active, barber.sort_order,
    ]),
  ),

  insert(
    'working_hours',
    ['day_of_week', 'opens_at', 'closes_at', 'is_closed'],
    seedWorkingHours.map((hours) => [hours.day_of_week, hours.opens_at, hours.closes_at, hours.is_closed]),
    'day_of_week',
  ),

  insert(
    'barber_schedules',
    ['barber_id', 'day_of_week', 'starts_at', 'ends_at', 'is_working'],
    seedBarberSchedules.map((schedule) => [
      schedule.barber_id, schedule.day_of_week, schedule.starts_at, schedule.ends_at, schedule.is_working,
    ]),
    'barber_id, day_of_week',
  ),

  insert(
    'testimonials',
    ['id', 'author_name', 'quote', 'rating', 'service_label', 'is_published', 'sort_order'],
    seedTestimonials.map((testimonial) => [
      testimonial.id, testimonial.author_name, testimonial.quote, testimonial.rating,
      testimonial.service_label, testimonial.is_published, testimonial.sort_order,
    ]),
  ),

  `-- Placeholder artwork that ships in /public. Replace these from the admin
-- panel once you have real photographs of the shop.
${insert(
    'gallery_images',
    ['id', 'url', 'caption', 'alt_text', 'is_published', 'sort_order'],
    seedGallery.map((image) => [
      image.id, image.url, image.caption, image.alt_text, image.is_published, image.sort_order,
    ]),
  )}`,
];

writeFileSync('supabase/seed.sql', `${blocks.join('\n\n')}\n`);
console.log('Wrote supabase/seed.sql');
