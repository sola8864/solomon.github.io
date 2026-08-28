import Image from 'next/image';
import Link from 'next/link';
import { ChevronDownIcon } from '@/components/ui/Icons';
import type { ShopSettings } from '@/lib/types';

/**
 * Full-height hero. The background is the client's uploaded image when there is
 * one, and a layered gradient + weave when there is not, so the page never
 * looks broken before any content is added.
 */
export function Hero({ settings }: { settings: ShopSettings }) {
  const [firstWord, ...restWords] = settings.hero_heading.split(' ');

  return (
    <section className="relative flex min-h-[100svh] items-center overflow-hidden">
      <div className="absolute inset-0">
        {settings.hero_image_url ? (
          <Image
            src={settings.hero_image_url}
            alt={`Inside ${settings.shop_name}`}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
        ) : (
          <div className="h-full w-full bg-weave bg-ink" aria-hidden="true" />
        )}
        {/* Keeps text contrast well above AA no matter what photo is uploaded. */}
        <div className="absolute inset-0 bg-gradient-to-b from-ink/85 via-ink/75 to-ink" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_10%,rgba(10,10,10,0.85)_85%)]" />
      </div>

      <div className="container-page relative z-10 py-32 text-center">
        <p className="eyebrow animate-fade-in">Est. Premium Grooming Lounge</p>

        <h1 className="heading-xl mt-7 animate-fade-up text-balance">
          <span className="block">{firstWord}</span>
          {restWords.length > 0 && (
            <span className="mt-2 block text-gold">{restWords.join(' ')}</span>
          )}
        </h1>

        <div
          className="mx-auto mt-8 flex max-w-md items-center gap-4 animate-fade-up"
          style={{ animationDelay: '120ms' }}
          aria-hidden="true"
        >
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-gold/60" />
          <span className="text-[11px] uppercase tracking-[0.32em] text-gold">{settings.tagline}</span>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-gold/60" />
        </div>

        <p
          className="mx-auto mt-8 max-w-xl animate-fade-up text-[16px] leading-[1.8] text-cream-dim"
          style={{ animationDelay: '200ms' }}
        >
          {settings.hero_subheading}
        </p>

        <div
          className="mt-11 flex animate-fade-up flex-col items-center justify-center gap-4 sm:flex-row"
          style={{ animationDelay: '280ms' }}
        >
          <Link href="/booking" className="btn-primary w-full sm:w-auto">
            Book Appointment
          </Link>
          <Link href="/services" className="btn-outline w-full sm:w-auto">
            View Services
          </Link>
        </div>
      </div>

      <a
        href="#about"
        className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 text-gold/60 transition-colors hover:text-gold"
        aria-label="Scroll to content"
      >
        <ChevronDownIcon className="animate-bounce" width={26} height={26} />
      </a>
    </section>
  );
}
