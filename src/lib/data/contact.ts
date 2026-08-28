import { createAdminSupabase, createReadClient } from '@/lib/supabase/server';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { demo, demoId } from '@/lib/demo-store';
import type { ContactMessage } from '@/lib/types';

export async function createContactMessage(input: {
  name: string;
  email: string;
  phone?: string | null;
  message: string;
}): Promise<ContactMessage> {
  const row = {
    ...input,
    phone: input.phone ?? null,
    is_read: false,
    created_at: new Date().toISOString(),
  };

  if (!isSupabaseConfigured) {
    const created = { ...row, id: demoId() };
    demo().contactMessages.unshift(created);
    return created;
  }

  const supabase = createAdminSupabase() ?? (await createReadClient());
  const { data, error } = await supabase!.from('contact_messages').insert(row).select().single();
  if (error) throw new Error(error.message);
  return data as ContactMessage;
}

export async function getContactMessages(): Promise<ContactMessage[]> {
  if (!isSupabaseConfigured) return [...demo().contactMessages];

  const supabase = await createReadClient();
  const { data } = await supabase!
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);
  return (data ?? []) as ContactMessage[];
}

export async function markContactMessageRead(id: string, isRead: boolean): Promise<void> {
  if (!isSupabaseConfigured) {
    const message = demo().contactMessages.find((row) => row.id === id);
    if (message) message.is_read = isRead;
    return;
  }
  const supabase = createAdminSupabase() ?? (await createReadClient());
  const { error } = await supabase!.from('contact_messages').update({ is_read: isRead }).eq('id', id);
  if (error) throw new Error(error.message);
}
