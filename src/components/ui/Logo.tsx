import Link from 'next/link';

/** Monogram + wordmark. The 'A' is drawn as a razor blade silhouette. */
export function LogoMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" focusable="false">
      <rect x="1" y="1" width="38" height="38" rx="2" stroke="currentColor" strokeWidth="1" fill="none" opacity="0.45" />
      <path
        d="M20 9.5 27.5 30h-3.6l-1.6-4.7h-8.6L12.1 30H8.5L16 9.5h4Zm-1.9 4.6-3.1 8.6h6.2l-3.1-8.6Z"
        fill="currentColor"
      />
      <path d="M13 33.5h14" stroke="currentColor" strokeWidth="1" opacity="0.6" />
    </svg>
  );
}

export function Logo({ shopName, href = '/' }: { shopName: string; href?: string }) {
  const [first, ...rest] = shopName.split(' ');

  return (
    <Link
      href={href}
      className="group flex items-center gap-3 text-gold transition-opacity duration-300 hover:opacity-85"
      aria-label={`${shopName} — home`}
    >
      <LogoMark className="h-9 w-9 shrink-0" />
      <span className="flex flex-col leading-none">
        <span className="font-display text-lg tracking-wide text-cream">{first}</span>
        {rest.length > 0 && (
          <span className="mt-0.5 text-[9px] uppercase tracking-[0.3em] text-gold">{rest.join(' ')}</span>
        )}
      </span>
    </Link>
  );
}
