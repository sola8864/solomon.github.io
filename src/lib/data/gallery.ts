import { createAdminSupabase, createReadClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { bySortOrder, demo, demoId, nextSortOrder } from '@/lib/demo-store';
import type { GalleryImage } from '@/lib/types';

export async function getGallery(options: { publishedOnly?: boolean } = {}): Promise<GalleryImage[]> {
  const { publishedOnly = true } = options;

  if (!isSupabaseConfigured) {
    return demo()
      .gallery.filter((image) => (publishedOnly ? image.is_published : true))
      .sort(bySortOrder);
  }

  const supabase = await createReadClient();
  let query = supabase!.from('gallery_images').select('*').order('sort_order');
  if (publishedOnly) query = query.eq('is_published', true);
  const { data } = await query;
  return (data ?? []) as GalleryImage[];
}

export type GalleryInput = Omit<GalleryImage, 'id' | 'sort_order'> & { id?: string; sort_order?: number };

export async function saveGalleryImage(input: GalleryInput): Promise<GalleryImage> {
  if (!isSupabaseConfigured) {
    const store = demo();
    if (input.id) {
      const index = store.gallery.findIndex((image) => image.id === input.id);
      if (index === -1) throw new Error('Image not found');
      store.gallery[index] = { ...store.gallery[index], ...input } as GalleryImage;
      return store.gallery[index];
    }
    const created: GalleryImage = {
      ...input,
      id: demoId(),
      sort_order: input.sort_order || nextSortOrder(store.gallery),
    } as GalleryImage;
    store.gallery.push(created);
    return created;
  }

  const supabase = createAdminSupabase() ?? (await createReadClient());
  const { data, error } = await supabase!.from('gallery_images').upsert(input).select().single();
  if (error) throw new Error(error.message);
  return data as GalleryImage;
}

export async function deleteGalleryImage(id: string): Promise<void> {
  if (!isSupabaseConfigured) {
    const store = demo();
    store.gallery = store.gallery.filter((image) => image.id !== id);
    return;
  }

  const supabase = createAdminSupabase() ?? (await createReadClient());
  // Remove the underlying file too, so Storage does not fill with orphans.
  const { data: existing } = await supabase!
    .from('gallery_images')
    .select('storage_path')
    .eq('id', id)
    .maybeSingle();

  const { error } = await supabase!.from('gallery_images').delete().eq('id', id);
  if (error) throw new Error(error.message);

  const path = (existing as { storage_path: string | null } | null)?.storage_path;
  if (path) await supabase!.storage.from('gallery').remove([path]);
}

/** Persist a new drag-and-drop ordering in one pass. */
export async function reorderGallery(orderedIds: string[]): Promise<void> {
  if (!isSupabaseConfigured) {
    const store = demo();
    orderedIds.forEach((id, index) => {
      const image = store.gallery.find((row) => row.id === id);
      if (image) image.sort_order = index + 1;
    });
    return;
  }

  const supabase = createAdminSupabase() ?? (await createReadClient());
  await Promise.all(
    orderedIds.map((id, index) =>
      supabase!.from('gallery_images').update({ sort_order: index + 1 }).eq('id', id),
    ),
  );
}
