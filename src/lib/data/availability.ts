import { createAdminSupabase, createReadClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { demo, demoId } from '@/lib/demo-store';
import { seedWorkingHours } from '@/lib/seed-data';
import type { BarberSchedule, TimeOff, WorkingHours } from '@/lib/types';

export async function getWorkingHours(): Promise<WorkingHours[]> {
  if (!isSupabaseConfigured) {
    return [...demo().workingHours].sort((a, b) => a.day_of_week - b.day_of_week);
  }

  const supabase = await createReadClient();
  const { data } = await supabase!.from('working_hours').select('*').order('day_of_week');
  const rows = (data ?? []) as WorkingHours[];
  if (rows.length === 7) return rows;

  // Fill any day the client has not configured yet with a sensible default.
  return seedWorkingHours.map((fallback) => rows.find((row) => row.day_of_week === fallback.day_of_week) ?? fallback);
}

export async function saveWorkingHours(rows: WorkingHours[]): Promise<void> {
  const normalised = rows.map((row) => ({
    day_of_week: row.day_of_week,
    opens_at: row.opens_at,
    closes_at: row.closes_at,
    is_closed: row.is_closed,
  }));

  if (!isSupabaseConfigured) {
    demo().workingHours = normalised;
    return;
  }

  const supabase = createAdminSupabase() ?? (await createReadClient());
  const { error } = await supabase!.from('working_hours').upsert(normalised, { onConflict: 'day_of_week' });
  if (error) throw new Error(error.message);
}

export async function getBarberSchedules(): Promise<BarberSchedule[]> {
  if (!isSupabaseConfigured) return [...demo().barberSchedules];

  const supabase = await createReadClient();
  const { data } = await supabase!.from('barber_schedules').select('*');
  return (data ?? []) as BarberSchedule[];
}

export async function saveBarberSchedules(rows: Array<Omit<BarberSchedule, 'id'> & { id?: string }>) {
  if (!isSupabaseConfigured) {
    const store = demo();
    rows.forEach((row) => {
      const index = store.barberSchedules.findIndex(
        (schedule) => schedule.barber_id === row.barber_id && schedule.day_of_week === row.day_of_week,
      );
      if (index === -1) store.barberSchedules.push({ ...row, id: demoId() } as BarberSchedule);
      else store.barberSchedules[index] = { ...store.barberSchedules[index], ...row };
    });
    return;
  }

  const supabase = createAdminSupabase() ?? (await createReadClient());
  const { error } = await supabase!
    .from('barber_schedules')
    .upsert(rows, { onConflict: 'barber_id,day_of_week' });
  if (error) throw new Error(error.message);
}

export async function getTimeOff(): Promise<TimeOff[]> {
  if (!isSupabaseConfigured) {
    return [...demo().timeOff].sort((a, b) => a.starts_on.localeCompare(b.starts_on));
  }

  const supabase = await createReadClient();
  const { data } = await supabase!.from('time_off').select('*').order('starts_on');
  return (data ?? []) as TimeOff[];
}

export async function addTimeOff(input: Omit<TimeOff, 'id'>): Promise<TimeOff> {
  if (!isSupabaseConfigured) {
    const created = { ...input, id: demoId() };
    demo().timeOff.push(created);
    return created;
  }

  const supabase = createAdminSupabase() ?? (await createReadClient());
  const { data, error } = await supabase!.from('time_off').insert(input).select().single();
  if (error) throw new Error(error.message);
  return data as TimeOff;
}

export async function deleteTimeOff(id: string): Promise<void> {
  if (!isSupabaseConfigured) {
    const store = demo();
    store.timeOff = store.timeOff.filter((entry) => entry.id !== id);
    return;
  }
  const supabase = createAdminSupabase() ?? (await createReadClient());
  const { error } = await supabase!.from('time_off').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
