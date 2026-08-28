import type { Metadata, Viewport } from 'next';
import { Inter, Playfair_Display } from 'next/font/google';
import { getSettings } from '@/lib/data/settings';
import './globals.css';

const display = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-display',
  display: 'swap',
});

const sans = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const viewport: Viewport = {
  themeColor: '#0A0A0A',
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const description = `${settings.shop_name} — ${settings.tagline} A premium barbershop in ${settings.city || 'town'} offering precision cuts, beard grooming and traditional hot towel shaves. Book online in under a minute.`;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: `${settings.shop_name} — ${settings.tagline}`,
      template: `%s · ${settings.shop_name}`,
    },
    description,
    keywords: [
      'barbershop',
      'haircut',
      settings.city,
      'skin fade',
      'beard trim',
      'hot towel shave',
      settings.shop_name,
    ].filter(Boolean) as string[],
    openGraph: {
      type: 'website',
      siteName: settings.shop_name,
      title: `${settings.shop_name} — ${settings.tagline}`,
      description,
      url: siteUrl,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${settings.shop_name} — ${settings.tagline}`,
      description,
    },
    icons: {
      icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }],
      apple: '/favicon.svg',
    },
    robots: { index: true, follow: true },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
