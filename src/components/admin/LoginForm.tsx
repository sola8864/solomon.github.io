'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useState, type FormEvent } from 'react';
import { SpinnerIcon } from '@/components/ui/Icons';
import { createClient } from '@/lib/supabase/client';
import { cx } from '@/lib/format';

export function LoginForm({ demoMode }: { demoMode: boolean }) {
  return (
    <Suspense fallback={<div className="h-64" />}>
      <LoginFormInner demoMode={demoMode} />
    </Suspense>
  );
}

function LoginFormInner({ demoMode }: { demoMode: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get('next') || '/admin';

  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get('email') ?? '');
    const password = String(formData.get('password') ?? '');

    try {
      if (demoMode) {
        const response = await fetch('/api/admin/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password }),
        });
        const result = await response.json();
        if (!response.ok) {
          setError(result.error ?? 'Could not sign you in.');
          return;
        }
      } else {
        const supabase = createClient();
        if (!supabase) {
          setError('Supabase is not configured on this deployment.');
          return;
        }
        const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
        if (authError) {
          setError(authError.message);
          return;
        }
      }

      router.replace(next);
      router.refresh();
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {!demoMode && (
        <div>
          <label htmlFor="email" className="field-label">
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="username"
            required
            className="field"
            placeholder="you@abelbarbershop.com"
          />
        </div>
      )}

      <div>
        <label htmlFor="password" className="field-label">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={cx('field', error && 'field-error')}
        />
      </div>

      {error && (
        <p role="alert" className="rounded-sm border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </p>
      )}

      <button type="submit" disabled={busy} className="btn-primary w-full">
        {busy ? (
          <>
            <SpinnerIcon width={17} height={17} /> Signing in
          </>
        ) : (
          'Sign In'
        )}
      </button>

      {demoMode && (
        <p className="rounded-sm border border-gold/25 bg-gold/5 px-4 py-3 text-[12px] leading-relaxed text-cream-dim">
          <span className="text-gold">Demo mode.</span> Supabase is not configured, so the panel is
          protected by a single passphrase (<code className="text-cream">abel-demo</code> unless you
          changed <code className="text-cream">DEMO_ADMIN_PASSWORD</code>). Data resets when the server
          restarts.
        </p>
      )}
    </form>
  );
}
