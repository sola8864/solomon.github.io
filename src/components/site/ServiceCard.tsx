import Image from 'next/image';
import Link from 'next/link';
import { ClockIcon } from '@/components/ui/Icons';
import { ImagePlaceholder } from '@/components/ui/Placeholder';
import { formatPrice } from '@/lib/format';
import { formatDuration } from '@/lib/time';
import type { Service } from '@/lib/types';

/** Featured-service tile used on the home page. */
export function ServiceCard({ service, currencySymbol }: { service: Service; currencySymbol: string }) {
  return (
    <Link
      href={`/booking?service=${service.id}`}
      className="group card-hover flex h-full flex-col overflow-hidden"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        {service.image_url ? (
          <Image
            src={service.image_url}
            alt={service.name}
            fill
            loading="lazy"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <ImagePlaceholder label={service.name} />
        )}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-ink-soft to-transparent" />
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-4">
          <h3 className="heading-md text-lg transition-colors group-hover:text-gold">{service.name}</h3>
          <span className="shrink-0 font-display text-xl text-gold">
            {formatPrice(service.price_cents, currencySymbol)}
          </span>
        </div>

        {service.description && (
          <p className="body-text mt-3 line-clamp-3 text-sm">{service.description}</p>
        )}

        <div className="mt-auto flex items-center gap-2 pt-5 text-[12px] uppercase tracking-[0.16em] text-cream-dim/70">
          <ClockIcon width={15} height={15} className="text-gold/70" />
          {formatDuration(service.duration_minutes)}
        </div>
      </div>
    </Link>
  );
}
