import { createAdminSupabase, createReadClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { bySortOrder, demo, demoId, nextSortOrder } from '@/lib/demo-store';
import { slugify } from '@/lib/format';
import type { Barber } from '@/lib/types';

export async function getBarbers(options: { activeOnly?: boolean } = {}): Promise<Barber[]> {
  const { activeOnly = true } = options;

  if (!isSupabaseConfigured) {
    return demo()
      .barbers.filter((barber) => (activeOnly ? barber.is_active : true))
      .sort(bySortOrder);
  }

  const supabase = await createReadClient();
  let query = supabase!.from('barbers').select('*').order('sort_order');
  if (activeOnly) query = query.eq('is_active', true);
  const { data } = await query;
  return (data ?? []) as Barber[];
}

export async function getBarberBySlug(slug: string): Promise<Barber | null> {
  const barbers = await getBarbers({ activeOnly: false });
  return barbers.find((barber) => barber.slug === slug) ?? null;
}

export type BarberInput = Omit<Barber, 'id' | 'slug'> & { id?: string; slug?: string };

export async function saveBarber(input: BarberInput): Promise<Barber> {
  const payload = { ...input, slug: input.slug || slugify(input.name) };

  if (!isSupabaseConfigured) {
    const store = demo();
    if (input.id) {
      const index = store.barbers.findIndex((barber) => barber.id === input.id);
      if (index === -1) throw new Error('Barber not found');
      store.barbers[index] = { ...store.barbers[index], ...payload } as Barber;
      return store.barbers[index];
    }
    const created: Barber = {
      ...payload,
      id: demoId(),
      sort_order: payload.sort_order || nextSortOrder(store.barbers),
    } as Barber;
    store.barbers.push(created);
    return created;
  }

  const supabase = createAdminSupabase() ?? (await createReadClient());
  const { data, error } = await supabase!.from('barbers').upsert(payload).select().single();
  if (error) throw new Error(error.message);
  return data as Barber;
}

export async function deleteBarber(id: string): Promise<void> {
  if (!isSupabaseConfigured) {
    const store = demo();
    store.barbers = store.barbers.filter((barber) => barber.id !== id);
    store.barberSchedules = store.barberSchedules.filter((schedule) => schedule.barber_id !== id);
    return;
  }
  const supabase = createAdminSupabase() ?? (await createReadClient());
  const { error } = await supabase!.from('barbers').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
