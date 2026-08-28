'use client';

import { useActionState, useEffect, useRef, useState, type ReactNode } from 'react';
import { CheckIcon, SpinnerIcon, TrashIcon } from '@/components/ui/Icons';
import { idle, type ActionState } from '@/lib/action-state';
import { cx } from '@/lib/format';
import type { BookingStatus } from '@/lib/types';

type ServerAction = (prev: ActionState, form: FormData) => Promise<ActionState>;

/**
 * Every admin form is the same shape: post a FormData to a server action, then
 * show a success or error line underneath. This wraps that once.
 */
export function ActionForm({
  action,
  children,
  submitLabel = 'Save',
  className,
  resetOnSuccess = false,
  onSuccess,
}: {
  action: ServerAction;
  children: ReactNode;
  submitLabel?: string;
  className?: string;
  resetOnSuccess?: boolean;
  onSuccess?: () => void;
}) {
  const [state, formAction, pending] = useActionState(action, idle);
  const formRef = useRef<HTMLFormElement>(null);
  const handled = useRef<ActionState | null>(null);

  useEffect(() => {
    if (!state.ok || handled.current === state) return;
    handled.current = state;
    if (resetOnSuccess) formRef.current?.reset();
    onSuccess?.();
  }, [state, resetOnSuccess, onSuccess]);

  return (
    <form ref={formRef} action={formAction} className={className}>
      {children}

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className="btn-primary !px-6 !py-3">
          {pending ? (
            <>
              <SpinnerIcon width={16} height={16} /> Saving
            </>
          ) : (
            submitLabel
          )}
        </button>

        {state.ok && state.message && (
          <p role="status" className="flex items-center gap-2 text-sm text-emerald-400">
            <CheckIcon width={16} height={16} /> {state.message}
          </p>
        )}
        {state.error && (
          <p role="alert" className="text-sm text-red-400">
            {state.error}
          </p>
        )}
      </div>
    </form>
  );
}

/** Destructive action with a confirmation step, posted to a server action. */
export function DeleteForm({
  action,
  id,
  label = 'Delete',
  confirmMessage = 'Delete this permanently?',
}: {
  action: ServerAction;
  id: string;
  label?: string;
  confirmMessage?: string;
}) {
  const [state, formAction, pending] = useActionState(action, idle);
  const [armed, setArmed] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const timer = window.setTimeout(() => setArmed(false), 5000);
    return () => window.clearTimeout(timer);
  }, [armed]);

  if (!armed) {
    return (
      <button
        type="button"
        onClick={() => setArmed(true)}
        className="flex items-center gap-1.5 text-[12px] uppercase tracking-[0.14em] text-cream-dim transition-colors hover:text-red-400"
      >
        <TrashIcon width={15} height={15} /> {label}
        {state.error && <span className="ml-2 normal-case tracking-normal text-red-400">{state.error}</span>}
      </button>
    );
  }

  return (
    <form action={formAction} className="flex items-center gap-3">
      <input type="hidden" name="id" value={id} />
      <span className="text-[12px] text-cream-dim">{confirmMessage}</span>
      <button
        type="submit"
        disabled={pending}
        className="text-[12px] uppercase tracking-[0.14em] text-red-400 hover:underline"
      >
        {pending ? 'Deleting…' : 'Yes, delete'}
      </button>
      <button
        type="button"
        onClick={() => setArmed(false)}
        className="text-[12px] uppercase tracking-[0.14em] text-cream-dim hover:text-cream"
      >
        Cancel
      </button>
    </form>
  );
}

/** Collapsible editor row, so long lists stay readable. */
export function Collapsible({
  title,
  subtitle,
  badge,
  defaultOpen = false,
  children,
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  badge?: ReactNode;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-ink-line last:border-0">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 py-4 text-left transition-colors hover:text-gold"
      >
        <span className="min-w-0">
          <span className="block truncate text-[15px] text-cream">{title}</span>
          {subtitle && <span className="mt-0.5 block truncate text-[13px] text-cream-dim">{subtitle}</span>}
        </span>
        <span className="flex shrink-0 items-center gap-3">
          {badge}
          <span className="text-[12px] uppercase tracking-[0.14em] text-cream-dim">
            {open ? 'Close' : 'Edit'}
          </span>
        </span>
      </button>

      {open && <div className="pb-8 pt-2">{children}</div>}
    </div>
  );
}

export const STATUS_STYLES: Record<BookingStatus, string> = {
  pending: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
  confirmed: 'border-gold/40 bg-gold/10 text-gold',
  completed: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
  cancelled: 'border-ink-line bg-ink-raised text-cream-dim',
  no_show: 'border-red-500/40 bg-red-500/10 text-red-300',
};

export const STATUS_LABELS: Record<BookingStatus, string> = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  completed: 'Completed',
  cancelled: 'Cancelled',
  no_show: 'No show',
};

export function StatusBadge({ status }: { status: BookingStatus }) {
  return (
    <span
      className={cx(
        'inline-flex shrink-0 items-center rounded-full border px-3 py-1 text-[11px] uppercase tracking-[0.12em]',
        STATUS_STYLES[status],
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
