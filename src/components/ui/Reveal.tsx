'use client';

import { useEffect, useRef, useState, type ElementType, type ReactNode } from 'react';
import { cx } from '@/lib/format';

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Stagger in milliseconds, for lists that should cascade in. */
  delay?: number;
  as?: ElementType;
}

/**
 * Fades content up the first time it scrolls into view. If the observer never
 * fires (no JS, reduced motion) the content is still shown — see globals.css.
 */
export function Reveal({ children, className, delay = 0, as: Tag = 'div' }: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -60px 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      className={cx('reveal', visible && 'is-visible', className)}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Tag>
  );
}
