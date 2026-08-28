import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { PageHeader } from '@/components/site/PageHeader';
import { Reveal } from '@/components/ui/Reveal';
import { BeardIcon, CombIcon, RazorIcon, ScissorsIcon } from '@/components/ui/Icons';
import { getSettings } from '@/lib/data/settings';
import { getGallery } from '@/lib/data/gallery';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'About',
  description:
    'The story behind Abel Barbershop — how the shop started, what we believe a haircut should feel like, and a look inside the room.',
  openGraph: {
    title: 'About · Abel Barbershop',
    description: 'The story behind the shop and the standard we hold.',
  },
};

const VALUES = [
  {
    Icon: ScissorsIcon,
    title: 'The consultation comes first',
    body: 'We ask what you want before a single clipper goes on. Hair grows differently on everyone, and the cut has to suit the head it sits on.',
  },
  {
    Icon: RazorIcon,
    title: 'Old tools, kept sharp',
    body: 'Straight razors, hot towels and a proper neck shave. The finishing steps are the ones most shops drop when they are running late.',
  },
  {
    Icon: BeardIcon,
    title: 'Beards are their own craft',
    body: 'A beard is not an afterthought at the end of a cut. It gets its own time, its own shaping and its own conditioning.',
  },
  {
    Icon: CombIcon,
    title: 'You leave knowing how to keep it',
    body: 'We will tell you exactly which product we used and how to get the same finish at home in two minutes.',
  },
];

export default async function AboutPage() {
  const [settings, gallery] = await Promise.all([getSettings(), getGallery()]);
  const paragraphs = settings.about_body.split('\n').filter(Boolean);
  const interiorShots = gallery.slice(0, 3);

  return (
    <>
      <PageHeader eyebrow="Our Story" title={settings.about_heading} />

      <section className="py-20 lg:py-28">
        <div className="container-page grid gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
          <Reveal className="space-y-6">
            {paragraphs.map((paragraph, index) => (
              <p
                key={index}
                className={
                  index === 0
                    ? 'font-display text-xl leading-relaxed text-cream sm:text-2xl'
                    : 'body-text'
                }
              >
                {paragraph}
              </p>
            ))}

            <div className="flex flex-wrap gap-x-12 gap-y-6 pt-6">
              {[
                { value: '15+', label: 'Years behind the chair' },
                { value: '4', label: 'Specialist barbers' },
                { value: '6', label: 'Days a week' },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="font-display text-4xl text-gold">{stat.value}</p>
                  <p className="mt-1.5 text-[11px] uppercase tracking-[0.2em] text-cream-dim">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={120} className="grid grid-cols-2 gap-4 self-start">
            {interiorShots.map((image, index) => (
              <div
                key={image.id}
                className={`relative overflow-hidden rounded-sm border border-ink-line ${
                  index === 0 ? 'col-span-2 aspect-[4/3]' : 'aspect-square'
                }`}
              >
                <Image
                  src={image.url}
                  alt={image.alt_text}
                  fill
                  loading="lazy"
                  sizes="(max-width: 1024px) 50vw, 25vw"
                  className="object-cover"
                />
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="border-y border-ink-line bg-ink-soft py-20 lg:py-28">
        <div className="container-page">
          <Reveal className="max-w-2xl">
            <p className="eyebrow">How we work</p>
            <h2 className="heading-lg mt-5">Four things we never rush</h2>
            <div className="mt-6 h-px w-16 bg-gold/60" aria-hidden="true" />
          </Reveal>

          <div className="mt-14 grid gap-x-14 gap-y-12 sm:grid-cols-2">
            {VALUES.map(({ Icon, title, body }, index) => (
              <Reveal key={title} delay={index * 80} className="flex gap-5">
                <span className="mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-sm border border-gold/30 text-gold">
                  <Icon width={21} height={21} />
                </span>
                <div>
                  <h3 className="heading-md text-lg">{title}</h3>
                  <p className="body-text mt-3">{body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 text-center lg:py-28">
        <div className="container-page">
          <Reveal>
            <h2 className="heading-lg text-balance">Come and sit down</h2>
            <p className="body-text mx-auto mt-6 max-w-lg">
              {[settings.address_line1, settings.city, settings.postcode].filter(Boolean).join(', ')}
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/booking" className="btn-primary w-full sm:w-auto">
                Book Appointment
              </Link>
              <Link href="/contact" className="btn-outline w-full sm:w-auto">
                Find Us
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
