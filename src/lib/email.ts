import { formatPrice } from '@/lib/format';
import { formatLongDate, formatTime12h, zonedParts } from '@/lib/time';
import type { BookingWithDetails, ShopSettings } from '@/lib/types';

/**
 * Sends the booking confirmation through Resend when RESEND_API_KEY is set.
 * Without a key the message is logged instead, so local development and the
 * demo mode never fail a booking just because email is not wired up.
 */
async function send(options: { to: string; subject: string; html: string; text: string }): Promise<boolean> {
  const apiKey = (process.env.RESEND_API_KEY ?? '').trim();
  const from = process.env.BOOKING_FROM_EMAIL || 'Abel Barbershop <onboarding@resend.dev>';

  if (!apiKey) {
    console.info(`[email] RESEND_API_KEY not set — would have emailed ${options.to}: ${options.subject}`);
    return false;
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [options.to],
        subject: options.subject,
        html: options.html,
        text: options.text,
      }),
    });

    if (!response.ok) {
      console.error('[email] Resend rejected the message:', await response.text());
      return false;
    }
    return true;
  } catch (error) {
    // A failed email must never lose a confirmed booking.
    console.error('[email] Failed to send:', error);
    return false;
  }
}

export function bookingSummaryText(booking: BookingWithDetails, settings: ShopSettings): string {
  const parts = zonedParts(booking.starts_at, settings.timezone);
  const services = booking.services.map((service) => service.service_name).join(', ');

  return [
    `Booking reference: ${booking.reference}`,
    `When: ${formatLongDate(parts.dateISO, settings.timezone)} at ${formatTime12h(parts.time)}`,
    `Service: ${services}`,
    `Barber: ${booking.barber?.name ?? 'Any available barber'}`,
    `Total: ${formatPrice(booking.total_price_cents, settings.currency_symbol)}`,
  ].join('\n');
}

export async function sendBookingConfirmation(
  booking: BookingWithDetails,
  settings: ShopSettings,
): Promise<boolean> {
  const parts = zonedParts(booking.starts_at, settings.timezone);
  const when = `${formatLongDate(parts.dateISO, settings.timezone)} at ${formatTime12h(parts.time)}`;
  const address = [settings.address_line1, settings.city, settings.postcode].filter(Boolean).join(', ');

  const rows = booking.services
    .map(
      (service) => `<tr>
        <td style="padding:8px 0;color:#F5F1E8;">${escapeHtml(service.service_name)}</td>
        <td style="padding:8px 0;color:#C9A227;text-align:right;">${formatPrice(service.price_cents, settings.currency_symbol)}</td>
      </tr>`,
    )
    .join('');

  const html = `<!doctype html>
<html><body style="margin:0;background:#0A0A0A;font-family:Helvetica,Arial,sans-serif;">
  <div style="max-width:560px;margin:0 auto;padding:40px 24px;">
    <p style="letter-spacing:0.3em;font-size:11px;color:#C9A227;margin:0 0 8px;">${escapeHtml(settings.shop_name.toUpperCase())}</p>
    <h1 style="font-family:Georgia,serif;color:#F5F1E8;font-size:28px;margin:0 0 24px;">Your chair is booked</h1>
    <p style="color:#B9B3A6;font-size:15px;line-height:1.6;margin:0 0 24px;">
      Thanks ${escapeHtml(booking.customer_name.split(' ')[0])} — we have you down for <strong style="color:#F5F1E8;">${escapeHtml(when)}</strong>.
    </p>
    <div style="border:1px solid #242424;border-radius:6px;padding:20px;background:#121212;">
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        ${rows}
        <tr><td colspan="2" style="border-top:1px solid #242424;padding-top:12px;"></td></tr>
        <tr>
          <td style="color:#B9B3A6;font-size:13px;">Barber</td>
          <td style="color:#F5F1E8;text-align:right;font-size:13px;">${escapeHtml(booking.barber?.name ?? 'Any available barber')}</td>
        </tr>
        <tr>
          <td style="color:#B9B3A6;font-size:13px;">Reference</td>
          <td style="color:#F5F1E8;text-align:right;font-size:13px;">${escapeHtml(booking.reference)}</td>
        </tr>
        <tr>
          <td style="color:#B9B3A6;font-size:13px;padding-top:8px;">Total</td>
          <td style="color:#C9A227;text-align:right;font-size:18px;padding-top:8px;">${formatPrice(booking.total_price_cents, settings.currency_symbol)}</td>
        </tr>
      </table>
    </div>
    <p style="color:#B9B3A6;font-size:13px;line-height:1.7;margin:24px 0 0;">
      ${escapeHtml(address)}<br />
      ${escapeHtml(settings.phone)}
    </p>
    <p style="color:#6b6b6b;font-size:12px;line-height:1.7;margin:24px 0 0;">
      Need to change or cancel? Call us on ${escapeHtml(settings.phone)} and quote your reference.
    </p>
  </div>
</body></html>`;

  const customerSent = await send({
    to: booking.customer_email,
    subject: `Booking confirmed — ${when} at ${settings.shop_name}`,
    html,
    text: bookingSummaryText(booking, settings),
  });

  // Copy the shop in, so the client sees new bookings without opening the panel.
  const notify = (process.env.BOOKING_NOTIFY_EMAIL ?? '').trim() || settings.email;
  if (notify) {
    await send({
      to: notify,
      subject: `New booking — ${booking.customer_name}, ${when}`,
      html,
      text: `${bookingSummaryText(booking, settings)}\nPhone: ${booking.customer_phone}\nEmail: ${booking.customer_email}\nNotes: ${booking.notes ?? '—'}`,
    });
  }

  return customerSent;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
