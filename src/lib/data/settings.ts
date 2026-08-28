import { createAdminSupabase, createReadClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { demo } from '@/lib/demo-store';
import { seedSettings } from '@/lib/seed-data';
import type { ShopSettings } from '@/lib/types';

export async function getSettings(): Promise<ShopSettings> {
  if (!isSupabaseConfigured) return { ...demo().settings };

  const supabase = await createReadClient();
  const { data } = await supabase!.from('shop_settings').select('*').eq('id', 1).maybeSingle();
  // Fall back to the defaults if the settings row has not been seeded yet.
  return { ...seedSettings, ...(data ?? {}) } as ShopSettings;
}

export async function updateSettings(patch: Partial<ShopSettings>): Promise<ShopSettings> {
  if (!isSupabaseConfigured) {
    demo().settings = { ...demo().settings, ...patch, id: 1 };
    return { ...demo().settings };
  }

  const supabase = createAdminSupabase() ?? (await createReadClient());
  const { data, error } = await supabase!
    .from('shop_settings')
    .upsert({ ...patch, id: 1, updated_at: new Date().toISOString() })
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as ShopSettings;
}
