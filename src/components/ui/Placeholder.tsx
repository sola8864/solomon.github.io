import { LogoMark } from './Logo';
import { cx } from '@/lib/format';

/**
 * Stands in for a photo the client has not uploaded yet. It is deliberately
 * plain — a monogram on a dark weave — so an empty gallery still looks composed.
 */
export function ImagePlaceholder({
  label,
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={cx(
        'flex h-full w-full flex-col items-center justify-center gap-3 bg-weave bg-ink-soft text-gold/40',
        className,
      )}
      role="img"
      aria-label={label ? `Placeholder image: ${label}` : 'Placeholder image'}
    >
      <LogoMark className="h-10 w-10" />
      {label && (
        <span className="px-4 text-center text-[10px] uppercase tracking-[0.24em] text-cream-dim/50">
          {label}
        </span>
      )}
    </div>
  );
}
