import { Reveal } from '@/components/ui/Reveal';

/** Shared banner that opens every interior page. */
export function PageHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <section className="relative overflow-hidden border-b border-ink-line bg-ink-soft">
      <div className="absolute inset-0 bg-weave opacity-50" aria-hidden="true" />
      <div className="container-page relative pb-16 pt-36 text-center lg:pb-20 lg:pt-44">
        <Reveal>
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="heading-xl mt-5 text-balance">{title}</h1>
          <div className="mx-auto mt-7 h-px w-16 bg-gold/60" aria-hidden="true" />
          {description && <p className="body-text mx-auto mt-7 max-w-xl">{description}</p>}
        </Reveal>
      </div>
    </section>
  );
}
