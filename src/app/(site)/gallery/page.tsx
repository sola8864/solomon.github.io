import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHeader } from '@/components/site/PageHeader';
import { GalleryGrid } from '@/components/site/GalleryGrid';
import { Reveal } from '@/components/ui/Reveal';
import { getGallery } from '@/lib/data/gallery';
import { getSettings } from '@/lib/data/settings';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Gallery',
  description:
    'Recent cuts, fades, beard work and shots of the shop floor at Abel Barbershop.',
  openGraph: {
    title: 'Gallery · Abel Barbershop',
    description: 'Recent cuts, fades and beard work from the chair.',
  },
};

export default async function GalleryPage() {
  const [images, settings] = await Promise.all([getGallery(), getSettings()]);

  return (
    <>
      <PageHeader
        eyebrow="Our Work"
        title="Gallery"
        description="A running record of what leaves the chair. Tap any photo to see it full size."
      />

      <section className="py-16 lg:py-24">
        <div className="container-page">
          <GalleryGrid images={images} />

          <Reveal className="mt-20 text-center">
            <p className="body-text mx-auto max-w-md">
              Seen something you like? Bring a screenshot — or just the idea — and we will take it from
              there.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/booking" className="btn-primary w-full sm:w-auto">
                Book Appointment
              </Link>
              {settings.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline w-full sm:w-auto"
                >
                  Follow on Instagram
                </a>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
