import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { PageHeader } from '@/components/site/PageHeader';
import { Reveal } from '@/components/ui/Reveal';
import { ImagePlaceholder } from '@/components/ui/Placeholder';
import { getBarbers } from '@/lib/data/barbers';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'The Team',
  description:
    'Meet the barbers at Abel Barbershop — their specialities, experience and the work they are known for. Book with the barber who suits your cut.',
  openGraph: {
    title: 'The Team · Abel Barbershop',
    description: 'Meet the barbers behind the chairs.',
  },
};

export default async function BarbersPage() {
  const barbers = await getBarbers();

  return (
    <>
      <PageHeader
        eyebrow="The Team"
        title="Behind the chairs"
        description="Four barbers, four specialities, one standard. Book with whoever suits your cut — or let us pick whoever is free."
      />

      <section className="py-20 lg:py-28">
        <div className="container-page">
          {barbers.length === 0 ? (
            <p className="py-16 text-center text-cream-dim">
              Our team profiles are on their way. Call the shop and we will match you with a barber.
            </p>
          ) : (
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              {barbers.map((barber, index) => (
                <Reveal key={barber.id} delay={index * 80} className="h-full">
                  <article className="card-hover group flex h-full flex-col overflow-hidden">
                    <div className="relative aspect-[3/4] overflow-hidden">
                      {barber.photo_url ? (
                        <Image
                          src={barber.photo_url}
                          alt={`${barber.name}, barber at Abel Barbershop`}
                          fill
                          loading="lazy"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <ImagePlaceholder label={barber.name} />
                      )}
                      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-ink-soft via-ink-soft/70 to-transparent" />
                    </div>

                    <div className="flex flex-1 flex-col p-6">
                      <h2 className="heading-md text-lg">{barber.name}</h2>
                      {barber.specialty && (
                        <p className="mt-1.5 text-[11px] uppercase tracking-[0.2em] text-gold">
                          {barber.specialty}
                        </p>
                      )}
                      {barber.bio && <p className="body-text mt-4 text-sm">{barber.bio}</p>}

                      <div className="mt-auto flex items-center justify-between gap-3 pt-6">
                        {barber.years_experience != null && (
                          <span className="text-[11px] uppercase tracking-[0.18em] text-cream-dim/70">
                            {barber.years_experience} yrs experience
                          </span>
                        )}
                        <Link
                          href={`/booking?barber=${barber.id}`}
                          className="text-[11px] uppercase tracking-[0.18em] text-gold transition-opacity hover:opacity-70"
                        >
                          Book →
                        </Link>
                      </div>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          )}

          <Reveal className="mt-20 text-center">
            <Link href="/booking" className="btn-primary">
              Book With Any Barber
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
