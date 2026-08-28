import { createAdminSupabase, createReadClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { bySortOrder, demo, demoId, nextSortOrder } from '@/lib/demo-store';
import { slugify } from '@/lib/format';
import type { Service, ServiceCategory } from '@/lib/types';

export interface CategoryWithServices extends ServiceCategory {
  services: Service[];
}

export async function getCategories(): Promise<ServiceCategory[]> {
  if (!isSupabaseConfigured) return [...demo().categories].sort(bySortOrder);

  const supabase = await createReadClient();
  const { data } = await supabase!.from('service_categories').select('*').order('sort_order');
  return (data ?? []) as ServiceCategory[];
}

export async function getServices(options: { activeOnly?: boolean } = {}): Promise<Service[]> {
  const { activeOnly = true } = options;

  if (!isSupabaseConfigured) {
    return demo()
      .services.filter((service) => (activeOnly ? service.is_active : true))
      .sort(bySortOrder);
  }

  const supabase = await createReadClient();
  let query = supabase!.from('services').select('*').order('sort_order');
  if (activeOnly) query = query.eq('is_active', true);
  const { data } = await query;
  return (data ?? []) as Service[];
}

/** The public menu: categories in order, each with its active services. */
export async function getMenu(options: { activeOnly?: boolean } = {}): Promise<CategoryWithServices[]> {
  const [categories, services] = await Promise.all([getCategories(), getServices(options)]);

  const grouped = categories.map((category) => ({
    ...category,
    services: services.filter((service) => service.category_id === category.id).sort(bySortOrder),
  }));

  const uncategorised = services.filter(
    (service) => !service.category_id || !categories.some((c) => c.id === service.category_id),
  );

  if (uncategorised.length) {
    grouped.push({
      id: 'uncategorised',
      name: 'More Services',
      slug: 'more',
      description: null,
      sort_order: 999,
      services: uncategorised.sort(bySortOrder),
    });
  }

  return grouped.filter((category) => category.services.length > 0);
}

export async function getFeaturedServices(limit = 4): Promise<Service[]> {
  const services = await getServices({ activeOnly: true });
  const featured = services.filter((service) => service.is_featured);
  return (featured.length ? featured : services).slice(0, limit);
}

export async function getServicesByIds(ids: string[]): Promise<Service[]> {
  if (ids.length === 0) return [];
  const services = await getServices({ activeOnly: true });
  // Preserve the order the customer picked them in.
  return ids
    .map((id) => services.find((service) => service.id === id))
    .filter((service): service is Service => Boolean(service));
}

// --- admin writes ----------------------------------------------------------

export type ServiceInput = Omit<Service, 'id'> & { id?: string };

export async function saveService(input: ServiceInput): Promise<Service> {
  if (!isSupabaseConfigured) {
    const store = demo();
    if (input.id) {
      const index = store.services.findIndex((service) => service.id === input.id);
      if (index === -1) throw new Error('Service not found');
      store.services[index] = { ...store.services[index], ...input } as Service;
      return store.services[index];
    }
    const created: Service = {
      ...input,
      id: demoId(),
      sort_order: input.sort_order || nextSortOrder(store.services),
    } as Service;
    store.services.push(created);
    return created;
  }

  const supabase = createAdminSupabase() ?? (await createReadClient());
  const { data, error } = await supabase!.from('services').upsert(input).select().single();
  if (error) throw new Error(error.message);
  return data as Service;
}

export async function deleteService(id: string): Promise<void> {
  if (!isSupabaseConfigured) {
    const store = demo();
    store.services = store.services.filter((service) => service.id !== id);
    return;
  }
  const supabase = createAdminSupabase() ?? (await createReadClient());
  const { error } = await supabase!.from('services').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function saveCategory(input: {
  id?: string;
  name: string;
  description?: string | null;
  sort_order?: number;
}): Promise<ServiceCategory> {
  const payload = {
    ...input,
    slug: slugify(input.name),
    description: input.description ?? null,
  };

  if (!isSupabaseConfigured) {
    const store = demo();
    if (input.id) {
      const index = store.categories.findIndex((category) => category.id === input.id);
      if (index === -1) throw new Error('Category not found');
      store.categories[index] = { ...store.categories[index], ...payload } as ServiceCategory;
      return store.categories[index];
    }
    const created: ServiceCategory = {
      id: demoId(),
      name: payload.name,
      slug: payload.slug,
      description: payload.description,
      sort_order: payload.sort_order || nextSortOrder(store.categories),
    };
    store.categories.push(created);
    return created;
  }

  const supabase = createAdminSupabase() ?? (await createReadClient());
  const { data, error } = await supabase!.from('service_categories').upsert(payload).select().single();
  if (error) throw new Error(error.message);
  return data as ServiceCategory;
}

export async function deleteCategory(id: string): Promise<void> {
  if (!isSupabaseConfigured) {
    const store = demo();
    store.categories = store.categories.filter((category) => category.id !== id);
    store.services = store.services.map((service) =>
      service.category_id === id ? { ...service, category_id: null } : service,
    );
    return;
  }
  const supabase = createAdminSupabase() ?? (await createReadClient());
  const { error } = await supabase!.from('service_categories').delete().eq('id', id);
  if (error) throw new Error(error.message);
}
