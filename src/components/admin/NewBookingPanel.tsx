'use client';

import { useState } from 'react';
import { NewBookingForm } from './NewBookingForm';
import { AdminCard } from './Fields';
import { PlusIcon } from '@/components/ui/Icons';
import type { Barber } from '@/lib/types';
import type { CategoryWithServices } from '@/lib/data/services';

export function NewBookingPanel({
  menu,
  barbers,
  currencySymbol,
  defaultDate,
  defaultOpen = false,
}: {
  menu: CategoryWithServices[];
  barbers: Barber[];
  currencySymbol: string;
  defaultDate: string;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="btn-primary !px-6 !py-3">
        <PlusIcon width={16} height={16} /> Add Booking
      </button>
    );
  }

  return (
    <div className="mb-6 w-full">
      <AdminCard
        title="Add a booking"
        description="For phone bookings and walk-ins. The customer is not emailed."
        action={
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="text-[12px] uppercase tracking-[0.14em] text-cream-dim hover:text-gold"
          >
            Close
          </button>
        }
      >
        <NewBookingForm
          menu={menu}
          barbers={barbers}
          currencySymbol={currencySymbol}
          defaultDate={defaultDate}
        />
      </AdminCard>
    </div>
  );
}
