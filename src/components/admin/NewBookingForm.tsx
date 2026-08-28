'use client';

import { useState } from 'react';
import { ActionForm } from './Ui';
import { FieldRow, SelectField, TextArea, TextField } from './Fields';
import { createBookingAction } from '@/app/admin/actions';
import { formatPrice } from '@/lib/format';
import { formatDuration } from '@/lib/time';
import type { Barber, Service } from '@/lib/types';
import type { CategoryWithServices } from '@/lib/data/services';

/**
 * Manual booking entry for phone and walk-in customers. Clash detection still
 * applies, but the shop's published slot grid does not — staff can put someone
 * in at 18:50 if they want to.
 */
export function NewBookingForm({
  menu,
  barbers,
  currencySymbol,
  defaultDate,
  onDone,
}: {
  menu: CategoryWithServices[];
  barbers: Barber[];
  currencySymbol: string;
  defaultDate: string;
  onDone?: () => void;
}) {
  const [selected, setSelected] = useState<Service[]>([]);

  const totals = selected.reduce(
    (acc, service) => ({
      price: acc.price + service.price_cents,
      duration: acc.duration + service.duration_minutes,
    }),
    { price: 0, duration: 0 },
  );

  const toggle = (service: Service) =>
    setSelected((current) =>
      current.some((item) => item.id === service.id)
        ? current.filter((item) => item.id !== service.id)
        : [...current, service],
    );

  return (
    <ActionForm action={createBookingAction} submitLabel="Add Booking" onSuccess={onDone} resetOnSuccess>
      <fieldset>
        <legend className="field-label">Services</legend>
        <div className="max-h-56 space-y-4 overflow-y-auto rounded-sm border border-ink-line p-4">
          {menu.map((category) => (
            <div key={category.id}>
              <p className="text-[11px] uppercase tracking-[0.16em] text-gold/70">{category.name}</p>
              <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
                {category.services.map((service) => (
                  <label key={service.id} className="flex cursor-pointer items-center gap-2.5 text-sm">
                    <input
                      type="checkbox"
                      name="service_ids"
                      value={service.id}
                      onChange={() => toggle(service)}
                      className="h-4 w-4 accent-[#C9A227]"
                    />
                    <span className="text-cream">{service.name}</span>
                    <span className="ml-auto text-cream-dim">
                      {formatPrice(service.price_cents, currencySymbol)}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
        <p className="mt-2 text-[12px] text-cream-dim">
          {selected.length === 0
            ? 'Nothing selected yet.'
            : `${selected.length} service${selected.length === 1 ? '' : 's'} · ${formatDuration(totals.duration)} · ${formatPrice(totals.price, currencySymbol)}`}
        </p>
      </fieldset>

      <FieldRow className="mt-6">
        <TextField label="Date" name="date" type="date" defaultValue={defaultDate} required />
        <TextField label="Start time" name="time" type="time" step={300} required />
      </FieldRow>

      <FieldRow className="mt-5">
        <SelectField label="Barber" name="barber_id">
          <option value="">Any available barber</option>
          {barbers.map((barber) => (
            <option key={barber.id} value={barber.id}>
              {barber.name}
            </option>
          ))}
        </SelectField>
        <SelectField label="Status" name="status" defaultValue="confirmed">
          <option value="confirmed">Confirmed</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
        </SelectField>
      </FieldRow>

      <FieldRow className="mt-5">
        <TextField label="Customer name" name="customer_name" required />
        <TextField label="Phone" name="customer_phone" type="tel" required />
      </FieldRow>

      <FieldRow className="mt-5">
        <TextField
          label="Email"
          name="customer_email"
          type="email"
          className="sm:col-span-2"
          placeholder="walkin@example.com"
          required
        />
      </FieldRow>

      <TextArea label="Notes" name="notes" rows={2} className="mt-5" />
    </ActionForm>
  );
}
