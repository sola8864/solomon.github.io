'use client';

import { useState, useTransition } from 'react';
import { toggleMessageReadAction } from '@/app/admin/actions';
import { cx } from '@/lib/format';
import type { ContactMessage } from '@/lib/types';

export function MessageList({ messages, timezone }: { messages: ContactMessage[]; timezone: string }) {
  const [readState, setReadState] = useState<Record<string, boolean>>(
    Object.fromEntries(messages.map((message) => [message.id, message.is_read])),
  );
  const [, startTransition] = useTransition();

  return (
    <ul className="divide-y divide-ink-line">
      {messages.map((message) => {
        const isRead = readState[message.id] ?? message.is_read;
        return (
          <li key={message.id} className={cx('py-5', !isRead && 'border-l-2 border-gold pl-4')}>
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <div>
                <p className="text-[15px] text-cream">{message.name}</p>
                <p className="mt-0.5 text-[13px] text-cream-dim">
                  <a href={`mailto:${message.email}`} className="hover:text-gold">
                    {message.email}
                  </a>
                  {message.phone && (
                    <>
                      {' · '}
                      <a href={`tel:${message.phone}`} className="hover:text-gold">
                        {message.phone}
                      </a>
                    </>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <time className="text-[12px] text-cream-dim/70" dateTime={message.created_at}>
                  {new Intl.DateTimeFormat('en-GB', {
                    timeZone: timezone,
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  }).format(new Date(message.created_at))}
                </time>
                <button
                  type="button"
                  onClick={() => {
                    const next = !isRead;
                    setReadState((current) => ({ ...current, [message.id]: next }));
                    startTransition(async () => {
                      await toggleMessageReadAction(message.id, next);
                    });
                  }}
                  className="text-[12px] uppercase tracking-[0.14em] text-cream-dim transition-colors hover:text-gold"
                >
                  {isRead ? 'Mark unread' : 'Mark read'}
                </button>
              </div>
            </div>

            <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-cream-dim">
              {message.message}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
