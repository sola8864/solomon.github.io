'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { CheckIcon, SpinnerIcon } from '@/components/ui/Icons';
import { cx } from '@/lib/format';

type Status = 'idle' | 'sending' | 'sent';

export function ContactForm() {
  const [status, setStatus] = useState<Status>('idle');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus('sending');
    setErrors({});
    setFormError(null);

    const formData = new FormData(event.currentTarget);
    const payload = Object.fromEntries(formData.entries());

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();

      if (!response.ok) {
        setErrors(result.errors ?? {});
        setFormError(result.error ?? 'Something went wrong. Please try again.');
        setStatus('idle');
        return;
      }

      setStatus('sent');
    } catch {
      setFormError('We could not reach the server. Please check your connection and try again.');
      setStatus('idle');
    }
  }

  if (status === 'sent') {
    return (
      <div className="card flex flex-col items-center p-10 text-center" role="status">
        <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 text-gold">
          <CheckIcon width={26} height={26} />
        </span>
        <h3 className="heading-md mt-6 text-xl">Message sent</h3>
        <p className="body-text mt-3 max-w-sm">
          Thanks for getting in touch. We read every message and usually reply within one working day.
        </p>
        <button type="button" onClick={() => setStatus('idle')} className="btn-ghost mt-8">
          Send another
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="card p-8 lg:p-10">
      <h2 className="heading-md text-xl">Send us a message</h2>
      <p className="body-text mt-2 text-sm">
        For bookings, the{' '}
        <Link href="/booking" className="text-gold underline-offset-4 hover:underline">
          booking page
        </Link>{' '}
        is quicker.
      </p>

      <div className="mt-8 space-y-5">
        <Field label="Name" name="name" error={errors.name} autoComplete="name" required />
        <Field
          label="Email"
          name="email"
          type="email"
          error={errors.email}
          autoComplete="email"
          required
        />
        <Field label="Phone (optional)" name="phone" type="tel" error={errors.phone} autoComplete="tel" />

        <div>
          <label htmlFor="message" className="field-label">
            Message
          </label>
          <textarea
            id="message"
            name="message"
            rows={5}
            required
            aria-invalid={Boolean(errors.message)}
            aria-describedby={errors.message ? 'message-error' : undefined}
            className={cx('field resize-y', errors.message && 'field-error')}
            placeholder="How can we help?"
          />
          {errors.message && (
            <p id="message-error" className="error-text">
              {errors.message}
            </p>
          )}
        </div>
      </div>

      {formError && (
        <p role="alert" className="mt-6 rounded-sm border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {formError}
        </p>
      )}

      <button type="submit" disabled={status === 'sending'} className="btn-primary mt-8 w-full">
        {status === 'sending' ? (
          <>
            <SpinnerIcon width={17} height={17} /> Sending
          </>
        ) : (
          'Send Message'
        )}
      </button>
    </form>
  );
}

function Field({
  label,
  name,
  error,
  type = 'text',
  ...props
}: {
  label: string;
  name: string;
  error?: string;
  type?: string;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label htmlFor={name} className="field-label">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        className={cx('field', error && 'field-error')}
        {...props}
      />
      {error && (
        <p id={`${name}-error`} className="error-text">
          {error}
        </p>
      )}
    </div>
  );
}
