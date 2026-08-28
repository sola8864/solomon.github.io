import Link from 'next/link';
import { LogoMark } from '@/components/ui/Logo';

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <LogoMark className="h-12 w-12 text-gold" />
      <p className="eyebrow mt-8">Error 404</p>
      <h1 className="heading-lg mt-4">This page has been cut</h1>
      <p className="body-text mt-5 max-w-sm">
        The page you were after is not here. Let us point you back to the chair.
      </p>
      <div className="mt-10 flex flex-col gap-4 sm:flex-row">
        <Link href="/" className="btn-primary">
          Back to Home
        </Link>
        <Link href="/booking" className="btn-outline">
          Book Appointment
        </Link>
      </div>
    </main>
  );
}
