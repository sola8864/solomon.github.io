import { createAdminSupabase, createReadClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { bySortOrder, demo, demoId, nextSortOrder } from '@/lib/demo-store';
import type { Testimonial } from '@/lib/types';

export async function getTestimonials(options: { publishedOnly?: boolean } = {}): Promise<Testimonial[]> {
  const { publishedOnly = true } = options;

  if (!isSupabaseConfigured) {
    return demo()
      .testimonials.filter((row) => (publishedOnly ? row.is_published : true))
      .sort(bySortOrder);
  }

  const supabase = await createReadClient();
  let query = supabase!.from('testimonials').select('*').order('sort_order');
  if (publishedOnly) query = query.eq('is_published', true);
  const { data } = await query;
  return (data ?? []) as Testimonial[];
}

export type TestimonialInput = Omit<Testimonial, 'id' | 'sort_order'> & {
  id?: string;
  sort_order?: number;
};

export async function saveTestimonial(input: TestimonialInput): Promise<Testimonial> {
  if (!isSupabaseConfigured) {
    const store = demo();
    if (input.id) {
      const index = store.testimonials.findIndex((row) => row.id === input.id);
      if (index === -1) throw new Error('Testimonial not found');
      store.testimonials[index] = { ...store.testimonials[index], ...input } as Testimonial;
      return store.testimonials[index];
    }
    const created: Testimonial = {
      ...input,
      id: demoId(),
      sort_order: input.sort_order || nextSortOrder(store.testimonials),
    } as Testimonial;
    store.testimonials.push(created);
    return created;
  }

  const supabase = createAdminSupabase() ?? (await createReadClient());
  const { data, error } = await supabase!.from('testimonials').upsert(input).select().single();
  if (error) throw new Error(error.message);
  return data as Testimonial;
}

export async function deleteTestimonial(id: string): Promise<void> {
  if (!isSupabaseConfigured) {
    const store = demo();
    store.testimonials = store.testimonials.filter((row) => row.id !== id);
    return;
  }
  const supabase = createAdminSupabase() ?? (await createReadClient());
  const { error } = await supabase!.from('testimonials').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
