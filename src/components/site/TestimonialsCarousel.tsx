'use client';

import { useCallback, useEffect, useState } from 'react';
import { ChevronLeftIcon, ChevronRightIcon, QuoteIcon, StarIcon } from '@/components/ui/Icons';
import { cx } from '@/lib/format';
import type { Testimonial } from '@/lib/types';

const AUTOPLAY_MS = 7000;

export function TestimonialsCarousel({ testimonials }: { testimonials: Testimonial[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = testimonials.length;
  const go = useCallback((next: number) => setIndex(((next % count) + count) % count), [count]);

  useEffect(() => {
    if (paused || count < 2) return;
    const timer = window.setInterval(() => setIndex((current) => (current + 1) % count), AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [paused, count]);

  if (count === 0) return null;
  const active = testimonials[index];

  return (
    <div
      className="relative mx-auto max-w-3xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <QuoteIcon className="mx-auto mb-8 text-gold/40" width={36} height={36} />

      <div
        className="min-h-[220px] text-center sm:min-h-[200px]"
        aria-live="polite"
        aria-atomic="true"
        role="group"
        aria-roledescription="carousel"
        aria-label={`Review ${index + 1} of ${count}`}
      >
        <blockquote key={active.id} className="animate-fade-in">
          <p className="font-display text-xl leading-relaxed text-cream text-balance sm:text-2xl">
            “{active.quote}”
          </p>

          <footer className="mt-8">
            <div className="flex items-center justify-center gap-1" aria-label={`Rated ${active.rating} out of 5`}>
              {Array.from({ length: 5 }, (_, starIndex) => (
                <StarIcon
                  key={starIndex}
                  width={15}
                  height={15}
                  className={starIndex < active.rating ? 'fill-gold text-gold' : 'text-ink-line'}
                />
              ))}
            </div>
            <p className="mt-4 text-[12px] uppercase tracking-[0.24em] text-cream">{active.author_name}</p>
            {active.service_label && (
              <p className="mt-1.5 text-[12px] text-cream-dim/70">{active.service_label}</p>
            )}
          </footer>
        </blockquote>
      </div>

      {count > 1 && (
        <div className="mt-10 flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={() => go(index - 1)}
            aria-label="Previous review"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-ink-line text-cream-dim transition-colors hover:border-gold/60 hover:text-gold"
          >
            <ChevronLeftIcon width={17} height={17} />
          </button>

          <div className="flex gap-2.5">
            {testimonials.map((testimonial, dotIndex) => (
              <button
                key={testimonial.id}
                type="button"
                onClick={() => go(dotIndex)}
                aria-label={`Show review ${dotIndex + 1}`}
                aria-current={dotIndex === index}
                className={cx(
                  'h-1.5 rounded-full transition-all duration-300',
                  dotIndex === index ? 'w-7 bg-gold' : 'w-1.5 bg-ink-line hover:bg-gold/50',
                )}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => go(index + 1)}
            aria-label="Next review"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-ink-line text-cream-dim transition-colors hover:border-gold/60 hover:text-gold"
          >
            <ChevronRightIcon width={17} height={17} />
          </button>
        </div>
      )}
    </div>
  );
}
