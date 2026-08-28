'use client';

import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from '@/components/ui/Icons';
import type { GalleryImage } from '@/lib/types';

/** Masonry-style grid with a keyboard-accessible lightbox. */
export function GalleryGrid({ images }: { images: GalleryImage[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const close = useCallback(() => setOpenIndex(null), []);
  const step = useCallback(
    (delta: number) =>
      setOpenIndex((current) =>
        current === null ? null : (current + delta + images.length) % images.length,
      ),
    [images.length],
  );

  useEffect(() => {
    if (openIndex === null) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
      if (event.key === 'ArrowRight') step(1);
      if (event.key === 'ArrowLeft') step(-1);
    };

    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [openIndex, close, step]);

  if (images.length === 0) {
    return (
      <p className="py-20 text-center text-cream-dim">
        Photos are on their way. Follow us on Instagram in the meantime.
      </p>
    );
  }

  const active = openIndex === null ? null : images[openIndex];

  return (
    <>
      <div className="columns-2 gap-4 md:columns-3 lg:gap-6">
        {images.map((image, index) => (
          <button
            key={image.id}
            type="button"
            onClick={() => setOpenIndex(index)}
            className="group mb-4 block w-full overflow-hidden rounded-sm border border-ink-line transition-colors duration-300 hover:border-gold/50 lg:mb-6"
            aria-label={`View larger: ${image.alt_text}`}
          >
            <span className="relative block">
              <Image
                src={image.url}
                alt={image.alt_text}
                width={800}
                height={index % 3 === 1 ? 1000 : 600}
                loading={index < 4 ? 'eager' : 'lazy'}
                sizes="(max-width: 768px) 50vw, 33vw"
                className="h-auto w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
              />
              <span className="absolute inset-0 bg-ink/0 transition-colors duration-300 group-hover:bg-ink/25" />
            </span>
            {image.caption && (
              <span className="block px-4 py-3 text-left text-[12px] uppercase tracking-[0.16em] text-cream-dim transition-colors group-hover:text-gold">
                {image.caption}
              </span>
            )}
          </button>
        ))}
      </div>

      {active && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/96 p-4 animate-fade-in sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={active.caption ?? 'Gallery image'}
          onClick={close}
        >
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-ink-line text-cream transition-colors hover:border-gold hover:text-gold sm:right-8 sm:top-8"
            autoFocus
          >
            <CloseIcon width={20} height={20} />
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  step(-1);
                }}
                aria-label="Previous image"
                className="absolute left-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-ink-line text-cream transition-colors hover:border-gold hover:text-gold sm:left-8"
              >
                <ChevronLeftIcon width={20} height={20} />
              </button>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  step(1);
                }}
                aria-label="Next image"
                className="absolute right-3 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-ink-line text-cream transition-colors hover:border-gold hover:text-gold sm:right-8"
              >
                <ChevronRightIcon width={20} height={20} />
              </button>
            </>
          )}

          <figure
            className="max-h-full w-full max-w-4xl"
            onClick={(event) => event.stopPropagation()}
          >
            <Image
              src={active.url}
              alt={active.alt_text}
              width={1400}
              height={1000}
              className="mx-auto max-h-[78vh] w-auto rounded-sm object-contain"
              priority
            />
            <figcaption className="mt-5 text-center text-[12px] uppercase tracking-[0.2em] text-cream-dim">
              {active.caption ?? active.alt_text}
              <span className="ml-3 text-gold/70">
                {(openIndex ?? 0) + 1} / {images.length}
              </span>
            </figcaption>
          </figure>
        </div>
      )}
    </>
  );
}
