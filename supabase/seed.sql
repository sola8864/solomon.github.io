-- ===========================================================================
--  Abel Barbershop — starter content
--
--  GENERATED FILE — do not edit by hand.
--  Edit src/lib/seed-data.ts and run `npm run seed:sql`.
--
--  Run supabase/schema.sql first, then run this. It is safe to re-run: rows are
--  upserted by id, so your own edits to *other* rows are left alone.
-- ===========================================================================

insert into public.shop_settings (id, shop_name, tagline, hero_heading, hero_subheading, about_heading, about_body, address_line1, address_line2, city, postcode, country, phone, email, maps_embed_url, instagram_url, facebook_url, booking_slot_minutes, booking_lead_hours, booking_horizon_days, timezone, currency_code, currency_symbol) values
  (1, 'Abel Barbershop', 'Sharp. Classic. Precise.', 'ABEL BARBERSHOP', 'A premium grooming lounge where the classic cut meets a modern edge. Walk in sharp, walk out sharper.', 'A cut above, since day one', 'Abel Barbershop was built on a simple idea: a haircut should never feel rushed. Every chair in the room is a private appointment — hot towels, straight razors, and barbers who have spent years learning the difference between a good fade and a perfect one.

We blend old-school craft with a modern eye. Whether it is a sharp skin fade, a full beard sculpt, or a traditional hot towel shave, you get the same thing every time: unhurried attention and a finish that holds all week.', '42 Kingsway', 'Ground Floor', 'London', 'WC2B 6EN', 'United Kingdom', '+44 20 7946 0321', 'hello@abelbarbershop.com', 'https://www.google.com/maps?q=Kingsway,London&output=embed', 'https://instagram.com', 'https://facebook.com', 15, 2, 60, 'Europe/London', 'GBP', '£')
on conflict (id) do update set
  shop_name = excluded.shop_name,
  tagline = excluded.tagline,
  hero_heading = excluded.hero_heading,
  hero_subheading = excluded.hero_subheading,
  about_heading = excluded.about_heading,
  about_body = excluded.about_body,
  address_line1 = excluded.address_line1,
  address_line2 = excluded.address_line2,
  city = excluded.city,
  postcode = excluded.postcode,
  country = excluded.country,
  phone = excluded.phone,
  email = excluded.email,
  maps_embed_url = excluded.maps_embed_url,
  instagram_url = excluded.instagram_url,
  facebook_url = excluded.facebook_url,
  booking_slot_minutes = excluded.booking_slot_minutes,
  booking_lead_hours = excluded.booking_lead_hours,
  booking_horizon_days = excluded.booking_horizon_days,
  timezone = excluded.timezone,
  currency_code = excluded.currency_code,
  currency_symbol = excluded.currency_symbol
;

insert into public.service_categories (id, name, slug, description, sort_order) values
  ('c1000000-0000-4000-8000-000000000001', 'Haircuts', 'haircuts', 'Precision cuts finished with a hot towel and styling.', 1),
  ('c1000000-0000-4000-8000-000000000002', 'Beard Grooming', 'beard-grooming', 'Shaping, lining and conditioning for every beard length.', 2),
  ('c1000000-0000-4000-8000-000000000003', 'Shaves', 'shaves', 'Traditional straight razor work, taken slowly.', 3),
  ('c1000000-0000-4000-8000-000000000004', 'Combos', 'combos', 'The full chair. Cut and beard in one sitting.', 4),
  ('c1000000-0000-4000-8000-000000000005', 'Kids', 'kids', 'Patient cuts for under-12s.', 5),
  ('c1000000-0000-4000-8000-000000000006', 'Colour & Treatments', 'colour-treatments', 'Grey blending, tints and scalp care.', 6)
on conflict (id) do update set
  name = excluded.name,
  slug = excluded.slug,
  description = excluded.description,
  sort_order = excluded.sort_order
;

insert into public.services (id, category_id, name, description, price_cents, duration_minutes, is_active, is_featured, sort_order) values
  ('a1000000-0000-4000-8000-000000000001', 'c1000000-0000-4000-8000-000000000001', 'Classic Haircut', 'Scissor and clipper cut tailored to your head shape, finished with a hot towel and styling.', 2800, 45, true, true, 1),
  ('a1000000-0000-4000-8000-000000000002', 'c1000000-0000-4000-8000-000000000001', 'Skin Fade', 'A razor-clean fade from skin through to length, blended by hand for a seamless gradient.', 3200, 45, true, true, 2),
  ('a1000000-0000-4000-8000-000000000003', 'c1000000-0000-4000-8000-000000000001', 'Scissor Cut & Style', 'All-scissor work for longer hair, with texture through the top and a blow-dry finish.', 3000, 45, true, false, 3),
  ('a1000000-0000-4000-8000-000000000004', 'c1000000-0000-4000-8000-000000000001', 'Buzz Cut', 'One length all over, edged up around the ears and neckline.', 1800, 25, true, false, 4),
  ('a1000000-0000-4000-8000-000000000005', 'c1000000-0000-4000-8000-000000000002', 'Beard Trim & Shape', 'Clipper work, razor lines and a beard oil finish to hold the shape.', 1800, 30, true, true, 1),
  ('a1000000-0000-4000-8000-000000000006', 'c1000000-0000-4000-8000-000000000002', 'Beard Sculpt & Hot Towel', 'A full reshape with hot towels, steam and a conditioning treatment.', 2500, 40, true, false, 2),
  ('a1000000-0000-4000-8000-000000000007', 'c1000000-0000-4000-8000-000000000002', 'Line Up', 'Sharp razor edge-up on the hairline and beard between appointments.', 1200, 20, true, false, 3),
  ('a1000000-0000-4000-8000-000000000008', 'c1000000-0000-4000-8000-000000000003', 'Hot Towel Shave', 'The traditional ritual: hot towels, pre-shave oil, straight razor and a cold finish.', 3000, 45, true, true, 1),
  ('a1000000-0000-4000-8000-000000000009', 'c1000000-0000-4000-8000-000000000003', 'Head Shave', 'A full straight razor head shave, finished with balm.', 2800, 40, true, false, 2),
  ('a1000000-0000-4000-8000-000000000010', 'c1000000-0000-4000-8000-000000000004', 'Haircut & Beard Trim', 'Our most booked combination. A full cut followed by a shaped and oiled beard.', 4200, 70, true, true, 1),
  ('a1000000-0000-4000-8000-000000000011', 'c1000000-0000-4000-8000-000000000004', 'The Abel Full Service', 'Cut, beard sculpt, hot towel shave finish, scalp massage and styling. Ninety unhurried minutes.', 6500, 90, true, false, 2),
  ('a1000000-0000-4000-8000-000000000012', 'c1000000-0000-4000-8000-000000000005', 'Kids Cut (Under 12)', 'A patient, unhurried cut for younger clients.', 1800, 30, true, false, 1),
  ('a1000000-0000-4000-8000-000000000013', 'c1000000-0000-4000-8000-000000000006', 'Grey Blending', 'Subtle colour that softens grey without changing your natural tone.', 2500, 40, true, false, 1),
  ('a1000000-0000-4000-8000-000000000014', 'c1000000-0000-4000-8000-000000000006', 'Beard Colour', 'Even tone through the beard, matched to your hair.', 2000, 30, true, false, 2)
on conflict (id) do update set
  category_id = excluded.category_id,
  name = excluded.name,
  description = excluded.description,
  price_cents = excluded.price_cents,
  duration_minutes = excluded.duration_minutes,
  is_active = excluded.is_active,
  is_featured = excluded.is_featured,
  sort_order = excluded.sort_order
;

insert into public.barbers (id, name, slug, specialty, bio, years_experience, is_active, sort_order) values
  ('b1000000-0000-4000-8000-000000000001', 'Abel Mensah', 'abel-mensah', 'Skin fades & classic cuts', 'Abel opened the shop after twelve years behind the chair across London. He is quickest with a clipper and slowest to rush a fade.', 15, true, 1),
  ('b1000000-0000-4000-8000-000000000002', 'Marcus Reid', 'marcus-reid', 'Straight razor & hot towel shaves', 'Trained in traditional barbering, Marcus treats every shave as a ritual. Ask him about the cold finish.', 9, true, 2),
  ('b1000000-0000-4000-8000-000000000003', 'Dani Okoye', 'dani-okoye', 'Textured & curly hair', 'Dani specialises in curl patterns and textured crops, with an eye for shape that grows out well.', 7, true, 3),
  ('b1000000-0000-4000-8000-000000000004', 'Yusuf Kaya', 'yusuf-kaya', 'Beard sculpting & colour', 'Beard work is Yusuf’s craft — shaping, colour matching and treatments that keep the line sharp for weeks.', 11, true, 4)
on conflict (id) do update set
  name = excluded.name,
  slug = excluded.slug,
  specialty = excluded.specialty,
  bio = excluded.bio,
  years_experience = excluded.years_experience,
  is_active = excluded.is_active,
  sort_order = excluded.sort_order
;

insert into public.working_hours (day_of_week, opens_at, closes_at, is_closed) values
  (0, '10:00', '16:00', true),
  (1, '09:00', '19:00', false),
  (2, '09:00', '19:00', false),
  (3, '09:00', '20:00', false),
  (4, '09:00', '20:00', false),
  (5, '09:00', '20:00', false),
  (6, '08:00', '18:00', false)
on conflict (day_of_week) do update set
  opens_at = excluded.opens_at,
  closes_at = excluded.closes_at,
  is_closed = excluded.is_closed
;

insert into public.barber_schedules (barber_id, day_of_week, starts_at, ends_at, is_working) values
  ('b1000000-0000-4000-8000-000000000001', 0, '10:00', '16:00', false),
  ('b1000000-0000-4000-8000-000000000001', 1, '09:00', '19:00', true),
  ('b1000000-0000-4000-8000-000000000001', 2, '09:00', '19:00', false),
  ('b1000000-0000-4000-8000-000000000001', 3, '09:00', '20:00', true),
  ('b1000000-0000-4000-8000-000000000001', 4, '09:00', '20:00', true),
  ('b1000000-0000-4000-8000-000000000001', 5, '09:00', '20:00', true),
  ('b1000000-0000-4000-8000-000000000001', 6, '08:00', '18:00', true),
  ('b1000000-0000-4000-8000-000000000002', 0, '10:00', '16:00', false),
  ('b1000000-0000-4000-8000-000000000002', 1, '09:00', '19:00', true),
  ('b1000000-0000-4000-8000-000000000002', 2, '09:00', '19:00', true),
  ('b1000000-0000-4000-8000-000000000002', 3, '09:00', '20:00', false),
  ('b1000000-0000-4000-8000-000000000002', 4, '09:00', '20:00', true),
  ('b1000000-0000-4000-8000-000000000002', 5, '09:00', '20:00', true),
  ('b1000000-0000-4000-8000-000000000002', 6, '08:00', '18:00', true),
  ('b1000000-0000-4000-8000-000000000003', 0, '10:00', '16:00', false),
  ('b1000000-0000-4000-8000-000000000003', 1, '09:00', '19:00', false),
  ('b1000000-0000-4000-8000-000000000003', 2, '09:00', '19:00', true),
  ('b1000000-0000-4000-8000-000000000003', 3, '09:00', '20:00', true),
  ('b1000000-0000-4000-8000-000000000003', 4, '09:00', '20:00', true),
  ('b1000000-0000-4000-8000-000000000003', 5, '09:00', '20:00', true),
  ('b1000000-0000-4000-8000-000000000003', 6, '08:00', '18:00', true),
  ('b1000000-0000-4000-8000-000000000004', 0, '10:00', '16:00', false),
  ('b1000000-0000-4000-8000-000000000004', 1, '09:00', '19:00', true),
  ('b1000000-0000-4000-8000-000000000004', 2, '09:00', '19:00', true),
  ('b1000000-0000-4000-8000-000000000004', 3, '09:00', '20:00', true),
  ('b1000000-0000-4000-8000-000000000004', 4, '09:00', '20:00', false),
  ('b1000000-0000-4000-8000-000000000004', 5, '09:00', '20:00', true),
  ('b1000000-0000-4000-8000-000000000004', 6, '08:00', '18:00', true)
on conflict (barber_id, day_of_week) do update set
  starts_at = excluded.starts_at,
  ends_at = excluded.ends_at,
  is_working = excluded.is_working
;

insert into public.testimonials (id, author_name, quote, rating, service_label, is_published, sort_order) values
  ('e1000000-0000-4000-8000-000000000001', 'James O.', 'Best fade I have had in London, full stop. Abel took his time and talked me through the whole thing. Three weeks later it still sits right.', 5, 'Skin Fade', true, 1),
  ('e1000000-0000-4000-8000-000000000002', 'Tunde A.', 'The hot towel shave is worth it on its own. Proper old-school service, no rushing, and the shop feels like somewhere you want to sit for an hour.', 5, 'Hot Towel Shave', true, 2),
  ('e1000000-0000-4000-8000-000000000003', 'Chris D.', 'Dani understood my curls in about four seconds, which is more than the last three barbers managed. Booked in every month now.', 5, 'Scissor Cut & Style', true, 3),
  ('e1000000-0000-4000-8000-000000000004', 'Sam P.', 'Booked online at midnight, got a confirmation straight away, walked in the next morning. Beard has never looked this tidy.', 5, 'Beard Sculpt & Hot Towel', true, 4),
  ('e1000000-0000-4000-8000-000000000005', 'Michael R.', 'Took my son for his first proper cut. They were brilliant with him and he has not stopped checking the mirror since.', 5, 'Kids Cut', true, 5)
on conflict (id) do update set
  author_name = excluded.author_name,
  quote = excluded.quote,
  rating = excluded.rating,
  service_label = excluded.service_label,
  is_published = excluded.is_published,
  sort_order = excluded.sort_order
;

-- Placeholder artwork that ships in /public. Replace these from the admin
-- panel once you have real photographs of the shop.
insert into public.gallery_images (id, url, caption, alt_text, is_published, sort_order) values
  ('f1000000-0000-4000-8000-000000000001', '/gallery/placeholder-1.svg', 'Skin fade, textured top', 'Close-up of a freshly cut skin fade with a textured top', true, 1),
  ('f1000000-0000-4000-8000-000000000002', '/gallery/placeholder-2.svg', 'Classic side part', 'A classic side part styled with a matte finish', true, 2),
  ('f1000000-0000-4000-8000-000000000003', '/gallery/placeholder-3.svg', 'Hot towel shave', 'A barber applying a hot towel before a straight razor shave', true, 3),
  ('f1000000-0000-4000-8000-000000000004', '/gallery/placeholder-4.svg', 'Beard sculpt & line up', 'A sharply lined and sculpted beard', true, 4),
  ('f1000000-0000-4000-8000-000000000005', '/gallery/placeholder-5.svg', 'The chairs', 'Leather barber chairs under warm shop lighting', true, 5),
  ('f1000000-0000-4000-8000-000000000006', '/gallery/placeholder-6.svg', 'Low taper, curly crop', 'A low taper cut on curly hair', true, 6),
  ('f1000000-0000-4000-8000-000000000007', '/gallery/placeholder-7.svg', 'Straight razor detail', 'A straight razor detailing a neckline', true, 7),
  ('f1000000-0000-4000-8000-000000000008', '/gallery/placeholder-8.svg', 'Front of house', 'The shop front counter and mirrors', true, 8),
  ('f1000000-0000-4000-8000-000000000009', '/gallery/placeholder-9.svg', 'Buzz cut & beard blend', 'A buzz cut blended into a full beard', true, 9)
on conflict (id) do update set
  url = excluded.url,
  caption = excluded.caption,
  alt_text = excluded.alt_text,
  is_published = excluded.is_published,
  sort_order = excluded.sort_order
;
