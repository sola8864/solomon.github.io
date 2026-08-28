import type { ReactNode } from 'react';
import { cx } from '@/lib/format';

/** Plain server-rendered field wrappers shared by every admin form. */

export function FieldRow({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('grid gap-5 sm:grid-cols-2', className)}>{children}</div>;
}

export function TextField({
  label,
  name,
  hint,
  className,
  ...props
}: {
  label: string;
  name: string;
  hint?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={className}>
      <label htmlFor={name} className="field-label">
        {label}
      </label>
      <input id={name} name={name} className="field" {...props} />
      {hint && <p className="mt-1.5 text-[12px] text-cream-dim/70">{hint}</p>}
    </div>
  );
}

export function TextArea({
  label,
  name,
  hint,
  className,
  ...props
}: {
  label: string;
  name: string;
  hint?: string;
} & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div className={className}>
      <label htmlFor={name} className="field-label">
        {label}
      </label>
      <textarea id={name} name={name} className="field resize-y" {...props} />
      {hint && <p className="mt-1.5 text-[12px] text-cream-dim/70">{hint}</p>}
    </div>
  );
}

export function SelectField({
  label,
  name,
  children,
  className,
  ...props
}: {
  label: string;
  name: string;
  children: ReactNode;
} & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className={className}>
      <label htmlFor={name} className="field-label">
        {label}
      </label>
      <select id={name} name={name} className="field" {...props}>
        {children}
      </select>
    </div>
  );
}

export function Toggle({
  label,
  name,
  defaultChecked,
  hint,
}: {
  label: string;
  name: string;
  defaultChecked?: boolean;
  hint?: string;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-sm border border-ink-line bg-ink px-4 py-3">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="mt-0.5 h-4 w-4 shrink-0 accent-[#C9A227]"
      />
      <span>
        <span className="block text-sm text-cream">{label}</span>
        {hint && <span className="mt-0.5 block text-[12px] text-cream-dim/70">{hint}</span>}
      </span>
    </label>
  );
}

export function AdminCard({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="card p-6 lg:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="heading-md text-lg">{title}</h2>
          {description && <p className="mt-1.5 text-sm text-cream-dim">{description}</p>}
        </div>
        {action}
      </div>
      <div className="mt-7">{children}</div>
    </section>
  );
}

export function PageTitle({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
        <h1 className="heading-lg text-[28px]">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm text-cream-dim">{description}</p>}
      </div>
      {action}
    </header>
  );
}

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-sm border border-dashed border-ink-line px-6 py-12 text-center text-sm text-cream-dim">
      {children}
    </p>
  );
}
