import { NextResponse } from 'next/server';
import { contactSchema, fieldErrors } from '@/lib/validation';
import { createContactMessage } from '@/lib/data/contact';
import { clientKey, rateLimit } from '@/lib/rate-limit';

export async function POST(request: Request) {
  if (!rateLimit(clientKey(request, 'contact'), 5, 10 * 60 * 1000)) {
    return NextResponse.json(
      { error: 'Too many messages from this connection. Please try again later.' },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Please check the highlighted fields.', errors: fieldErrors(parsed.error) },
      { status: 422 },
    );
  }

  try {
    await createContactMessage({
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone || null,
      message: parsed.data.message,
    });
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error('[contact] Failed to save message:', error);
    return NextResponse.json(
      { error: 'We could not send your message. Please call the shop instead.' },
      { status: 500 },
    );
  }
}
