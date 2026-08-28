'use client';

import Image from 'next/image';
import { useEffect, useState, useTransition, type DragEvent } from 'react';
import { DragIcon, SpinnerIcon } from '@/components/ui/Icons';
import { ActionForm, DeleteForm } from './Ui';
import { TextField, Toggle } from './Fields';
import { deleteGalleryImageAction, reorderGalleryAction, saveGalleryImageAction } from '@/app/admin/actions';
import { cx } from '@/lib/format';
import type { GalleryImage } from '@/lib/types';

/** Drag to reorder; the new order is saved as soon as a card is dropped. */
export function GalleryManager({ images }: { images: GalleryImage[] }) {
  const [order, setOrder] = useState(images);
  const [dragId, setDragId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // Re-sync after a server revalidation (an upload, a delete).
  useEffect(() => setOrder(images), [images]);

  function onDrop(event: DragEvent<HTMLLIElement>, targetId: string) {
    event.preventDefault();
    if (!dragId || dragId === targetId) return;

    const next = [...order];
    const from = next.findIndex((image) => image.id === dragId);
    const to = next.findIndex((image) => image.id === targetId);
    if (from === -1 || to === -1) return;

    next.splice(to, 0, next.splice(from, 1)[0]);
    setOrder(next);
    setDragId(null);
    setError(null);

    startTransition(async () => {
      const result = await reorderGalleryAction(next.map((image) => image.id));
      if (!result.ok) setError(result.error ?? 'Could not save the new order.');
    });
  }

  if (order.length === 0) {
    return (
      <p className="rounded-sm border border-dashed border-ink-line px-6 py-12 text-center text-sm text-cream-dim">
        No images yet. Upload your first one above.
      </p>
    );
  }

  return (
    <div>
      <div className="mb-4 flex items-center gap-3 text-[12px] text-cream-dim">
        <DragIcon width={15} height={15} className="text-gold" />
        Drag a card to reorder the public gallery.
        {pending && <SpinnerIcon width={14} height={14} />}
        {error && <span className="text-red-400">{error}</span>}
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {order.map((image, index) => (
          <li
            key={image.id}
            draggable
            onDragStart={() => setDragId(image.id)}
            onDragEnd={() => setDragId(null)}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => onDrop(event, image.id)}
            className={cx(
              'card overflow-hidden transition-opacity',
              dragId === image.id && 'opacity-40',
            )}
          >
            <div className="relative aspect-[4/3] cursor-grab active:cursor-grabbing">
              <Image
                src={image.url}
                alt={image.alt_text}
                fill
                sizes="(max-width: 640px) 100vw, 33vw"
                className="object-cover"
                unoptimized
              />
              <span className="absolute left-2 top-2 rounded-sm bg-ink/85 px-2 py-1 text-[11px] text-gold">
                #{index + 1}
              </span>
              {!image.is_published && (
                <span className="absolute right-2 top-2 rounded-sm bg-ink/85 px-2 py-1 text-[11px] text-cream-dim">
                  Hidden
                </span>
              )}
            </div>

            <div className="p-4">
              <p className="truncate text-sm text-cream">{image.caption || 'No caption'}</p>

              <div className="mt-3 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setEditingId(editingId === image.id ? null : image.id)}
                  className="text-[12px] uppercase tracking-[0.14em] text-gold hover:underline"
                >
                  {editingId === image.id ? 'Close' : 'Edit'}
                </button>
                <DeleteForm
                  action={deleteGalleryImageAction}
                  id={image.id}
                  label="Delete"
                  confirmMessage="Delete this image?"
                />
              </div>

              {editingId === image.id && (
                <div className="mt-5 border-t border-ink-line pt-5">
                  <ActionForm action={saveGalleryImageAction} submitLabel="Save">
                    <input type="hidden" name="id" value={image.id} />
                    <input type="hidden" name="url" value={image.url} />
                    <input type="hidden" name="storage_path" value={image.storage_path ?? ''} />
                    <input type="hidden" name="sort_order" value={image.sort_order} />
                    <TextField label="Caption" name="caption" defaultValue={image.caption ?? ''} />
                    <TextField
                      label="Alt text"
                      name="alt_text"
                      defaultValue={image.alt_text}
                      className="mt-4"
                      hint="Describe the photo for screen readers and search engines."
                    />
                    <div className="mt-4">
                      <Toggle label="Published" name="is_published" defaultChecked={image.is_published} />
                    </div>
                  </ActionForm>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
