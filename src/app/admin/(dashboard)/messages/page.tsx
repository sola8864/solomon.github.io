import { AdminCard, EmptyState, PageTitle } from '@/components/admin/Fields';
import { MessageList } from '@/components/admin/MessageList';
import { getContactMessages } from '@/lib/data/contact';
import { getSettings } from '@/lib/data/settings';

export const dynamic = 'force-dynamic';

export default async function AdminMessagesPage() {
  const [messages, settings] = await Promise.all([getContactMessages(), getSettings()]);
  const unread = messages.filter((message) => !message.is_read).length;

  return (
    <>
      <PageTitle
        eyebrow="Inbox"
        title="Messages"
        description={
          unread > 0
            ? `${unread} unread message${unread === 1 ? '' : 's'} from the contact form.`
            : 'Everything from the website contact form lands here.'
        }
      />

      <AdminCard title={`All messages (${messages.length})`}>
        {messages.length === 0 ? (
          <EmptyState>Nothing yet. Messages from the contact page will show up here.</EmptyState>
        ) : (
          <MessageList messages={messages} timezone={settings.timezone} />
        )}
      </AdminCard>
    </>
  );
}
