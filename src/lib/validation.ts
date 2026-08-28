import { z } from 'zod';

/** Digits, spaces and the usual punctuation; 7–20 digits once stripped. */
const phoneSchema = z
  .string()
  .trim()
  .min(7, 'Enter a valid phone number')
  .max(24, 'Enter a valid phone number')
  .refine((value) => /^[+]?[\d\s().-]{7,24}$/.test(value), 'Enter a valid phone number')
  .refine((value) => value.replace(/\D/g, '').length >= 7, 'Enter a valid phone number');

export const bookingSchema = z.object({
  serviceIds: z.array(z.string().min(1)).min(1, 'Choose at least one service'),
  barberId: z.string().min(1).nullable().optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a date'),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Choose a time'),
  name: z.string().trim().min(2, 'Enter your name').max(80),
  phone: phoneSchema,
  email: z.string().trim().email('Enter a valid email address').max(120),
  notes: z.string().trim().max(500, 'Notes must be under 500 characters').optional().or(z.literal('')),
});

export type BookingPayload = z.infer<typeof bookingSchema>;

export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(80),
  email: z.string().trim().email('Enter a valid email address').max(120),
  phone: phoneSchema.optional().or(z.literal('')),
  message: z.string().trim().min(10, 'Tell us a little more').max(1000),
});

export type ContactPayload = z.infer<typeof contactSchema>;

/** Flattens a ZodError into `{ field: 'message' }` for inline form errors. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  return error.issues.reduce<Record<string, string>>((acc, issue) => {
    const key = String(issue.path[0] ?? 'form');
    if (!acc[key]) acc[key] = issue.message;
    return acc;
  }, {});
}
