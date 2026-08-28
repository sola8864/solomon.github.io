import { ImageResponse } from 'next/og';
import { getSettings } from '@/lib/data/settings';

export const runtime = 'nodejs';
export const alt = 'Abel Barbershop — a premium grooming lounge';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

/** Link-preview card, drawn from the same settings the site uses. */
export default async function OpengraphImage() {
  const settings = await getSettings();
  const location = [settings.city, settings.country].filter(Boolean).join(', ');

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0A0A0A',
          color: '#F5F1E8',
          border: '1px solid #C9A227',
        }}
      >
        <div
          style={{
            fontSize: 20,
            letterSpacing: 10,
            color: '#C9A227',
            textTransform: 'uppercase',
          }}
        >
          Premium Grooming Lounge
        </div>

        <div style={{ fontSize: 92, marginTop: 28, letterSpacing: -1 }}>
          {settings.shop_name.toUpperCase()}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 24, marginTop: 34 }}>
          <div style={{ width: 90, height: 1, background: '#C9A227' }} />
          <div style={{ fontSize: 26, letterSpacing: 6, color: '#C9A227' }}>
            {settings.tagline.toUpperCase()}
          </div>
          <div style={{ width: 90, height: 1, background: '#C9A227' }} />
        </div>

        {location && (
          <div style={{ fontSize: 24, marginTop: 46, color: '#B9B3A6' }}>{location}</div>
        )}
      </div>
    ),
    size,
  );
}
