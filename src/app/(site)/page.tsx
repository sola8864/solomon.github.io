import Image from 'next/image';
import Link from 'next/link';
import { Hero } from '@/components/site/Hero';
import { ServiceCard } from '@/components/site/ServiceCard';
import { TestimonialsCarousel } from '@/components/site/TestimonialsCarousel';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Reveal } from '@/components/ui/Reveal';
import { ClockIcon, PinIcon, RazorIcon, ScissorsIcon } from '@/components/ui/Icons';
import { getSettings } from '@/lib/data/settings';
import { getFeaturedServices } from '@/lib/data/services';
import { getTestimonials } from '@/lib/data/testimonials';
import { getGallery } from '@/lib/data/gallery';
import { getWorkingHours } from '@/lib/data/availability';
import { DAY_NAMES_SHORT, formatTime12h } from '@/lib/time';

export const revalidate = 60;

const PILLARS = [
  {
    Icon: ScissorsIcon,
    title: 'Precision, not speed',
    body: 'Generous appointment lengths so no cut is ever rushed to make the next one.',
  },
  {
    Icon: RazorIcon,
    title: 'Traditional craft',
    body: 'Hot towels, straight razors and the finishing details most shops skip.',
  },
  {
    Icon: ClockIcon,
    title: 'On time, every time',
    body: 'Real-time online booking. Your slot is yours — no queue, no waiting room.',
  },
];

export default async function HomePage() {
  const [settings, featured, testimonials, gallery, hours] = await Promise.all([
    getSettings(),
    getFeaturedServices(4),
    getTestimonials(),
    getGallery(),
    getWorkingHours(),
  ]);

  const galleryPreview = gallery.slice(0, 6);
  const aboutParagraphs = settings.about_body.split('\n').filter(Boolean);

  return (
    <>
      <Hero settings={settings} />

      {/* --- pillars ------------------------------------------------------ */}
      <section className="border-y border-ink-line bg-ink-soft">
        <div className="container-page grid gap-10 py-14 sm:grid-cols-3 lg:py-16">
          {PILLARS.map(({ Icon, title, body }, index) => (
            <Reveal key={title} delay={index * 90} className="flex gap-4">
              <Icon className="mt-1 shrink-0 text-gold" width={26} height={26} />
              <div>
                <h2 className="text-[13px] font-medium uppercase tracking-[0.18em] text-cream">{title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-cream-dim">{body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* --- about -------------------------------------------------------- */}
      <section id="about" className="scroll-mt-24 py-24 lg:py-32">
        <div className="container-page grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <p className="eyebrow">About the shop</p>
            <h2 className="heading-lg mt-5 text-balance">{settings.about_heading}</h2>
            <div className="mt-6 h-px w-16 bg-gold/60" aria-hidden="true" />

            <div className="mt-7 space-y-5">
              {aboutParagraphs.map((paragraph, index) => (
                <p key={index} className="body-text">
                  {paragraph}
                </p>
              ))}
            </div>

            <Link href="/about" className="btn-outline mt-9">
              Our Story
            </Link>
          </Reveal>

          <Reveal delay={120} className="relative">
            <div className="relative aspect-[4/5] overflow-hidden rounded-sm border border-ink-line">
              {gallery[0] ? (
                <Image
                  src={gallery[0].url}
                  alt={gallery[0].alt_text}
                  fill
                  loading="lazy"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              ) : (
                <div className="h-full w-full bg-weave bg-ink-soft" aria-hidden="true" />
              )}
            </div>
            {/* Gold frame offset behind the photo. */}
            <div
              className="pointer-events-none absolute -bottom-5 -right-5 -z-10 h-full w-full rounded-sm border border-gold/30"
              aria-hidden="true"
            />
          </Reveal>
        </div>
      </section>

      {/* --- featured services -------------------------------------------- */}
      <section className="border-t border-ink-line bg-ink-soft py-24 lg:py-32">
        <div className="container-page">
          <SectionHeading
            eyebrow="The Menu"
            title="Signature services"
            description="A short list of what we are booked for most. The full menu runs from a twenty-minute line up to the ninety-minute full service."
          />

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((service, index) => (
              <Reveal key={service.id} delay={index * 80} className="h-full">
                <ServiceCard service={service} currencySymbol={settings.currency_symbol} />
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-14 text-center">
            <Link href="/services" className="btn-outline">
              View Full Menu &amp; Prices
            </Link>
          </Reveal>
        </div>
      </section>

      {/* --- testimonials -------------------------------------------------- */}
      {testimonials.length > 0 && (
        <section className="py-24 lg:py-32">
          <div className="container-page">
            <SectionHeading eyebrow="Reviews" title="What the chair says" />
            <div className="mt-14">
              <TestimonialsCarousel testimonials={testimonials} />
            </div>
          </div>
        </section>
      )}

      {/* --- gallery strip -------------------------------------------------- */}
      {galleryPreview.length > 0 && (
        <section className="border-t border-ink-line py-24 lg:py-32">
          <div className="container-page">
            <SectionHeading
              eyebrow="Gallery"
              title="Fresh from the chair"
              description="A look at recent work and the room it happens in."
            />
          </div>

          <Reveal className="mt-14">
            <div className="grid grid-cols-2 gap-2 px-2 sm:grid-cols-3 lg:grid-cols-6">
              {galleryPreview.map((image) => (
                <Link
                  key={image.id}
                  href="/gallery"
                  className="group relative aspect-square overflow-hidden rounded-sm border border-ink-line transition-colors hover:border-gold/50"
                >
                  <Image
                    src={image.url}
                    alt={image.alt_text}
                    fill
                    loading="lazy"
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 16vw"
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <span className="absolute inset-0 bg-ink/30 transition-colors duration-300 group-hover:bg-ink/0" />
                </Link>
              ))}
            </div>
          </Reveal>

          <Reveal className="mt-12 text-center">
            <Link href="/gallery" className="btn-ghost">
              See the Full Gallery
            </Link>
          </Reveal>
        </section>
      )}

      {/* --- booking call to action ---------------------------------------- */}
      <section className="relative overflow-hidden border-y border-ink-line bg-ink-soft">
        <div className="absolute inset-0 bg-weave opacity-60" aria-hidden="true" />
        <div className="container-page relative py-24 text-center lg:py-28">
          <Reveal>
            <p className="eyebrow">Ready when you are</p>
            <h2 className="heading-lg mx-auto mt-5 max-w-2xl text-balance">
              Book your chair in under a minute
            </h2>
            <p className="body-text mx-auto mt-6 max-w-lg">
              Pick your service, your barber and a time that suits you. You will get a confirmation
              straight away.
            </p>
            <Link href="/booking" className="btn-primary mt-10">
              Book Appointment
            </Link>

            <div className="mx-auto mt-14 flex max-w-2xl flex-col items-center justify-center gap-6 text-sm text-cream-dim sm:flex-row sm:gap-12">
              {settings.address_line1 && (
                <span className="flex items-center gap-2.5">
                  <PinIcon width={17} height={17} className="text-gold" />
                  {[settings.address_line1, settings.city].filter(Boolean).join(', ')}
                </span>
              )}
              <span className="flex items-center gap-2.5">
                <ClockIcon width={17} height={17} className="text-gold" />
                {hours
                  .filter((day) => !day.is_closed)
                  .slice(0, 1)
                  .map(
                    (day) =>
                      `${DAY_NAMES_SHORT[day.day_of_week]}–Sat · ${formatTime12h(day.opens_at)} – ${formatTime12h(day.closes_at)}`,
                  )}
              </span>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
