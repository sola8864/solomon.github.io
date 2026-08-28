import { Reveal } from './Reveal';
import { cx } from '@/lib/format';

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  className?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
  className,
}: SectionHeadingProps) {
  return (
    <Reveal className={cx('max-w-2xl', align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow && <p className="eyebrow mb-4">{eyebrow}</p>}
      <h2 className="heading-lg text-balance">{title}</h2>
      <div
        className={cx('mt-6 h-px w-16 bg-gold/60', align === 'center' && 'mx-auto')}
        aria-hidden="true"
      />
      {description && <p className="body-text mt-6">{description}</p>}
    </Reveal>
  );
}
