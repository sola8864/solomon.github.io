'use client';

import Image from 'next/image';
import { useRef, useState } from 'react';
import { SpinnerIcon, UploadIcon } from '@/components/ui/Icons';
import { createClient } from '@/lib/supabase/client';
import { cx } from '@/lib/format';

/**
 * Image picker for the admin forms. With Supabase configured it uploads
 * straight to Storage and writes the public URL into the form; without it, the
 * client can still paste a URL, so the field always works.
 */
export function ImageField({
  label,
  name = 'image_url',
  bucket,
  defaultValue,
  pathName,
  defaultPath,
  hint,
}: {
  label: string;
  name?: string;
  bucket: 'gallery' | 'barbers' | 'services';
  defaultValue?: string | null;
  /** When set, the Storage object key is posted under this field name too. */
  pathName?: string;
  defaultPath?: string | null;
  hint?: string;
}) {
  const [url, setUrl] = useState(defaultValue ?? '');
  const [storagePath, setStoragePath] = useState(defaultPath ?? '');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const supabase = createClient();

  async function upload(file: File) {
    if (!supabase) return;

    setUploading(true);
    setError(null);

    try {
      if (file.size > 8 * 1024 * 1024) {
        setError('That file is over 8MB. Please compress it first.');
        return;
      }

      const extension = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
      const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(path, file, { cacheControl: '31536000', upsert: false });

      if (uploadError) {
        setError(uploadError.message);
        return;
      }

      const { data } = supabase.storage.from(bucket).getPublicUrl(path);
      setUrl(data.publicUrl);
      setStoragePath(path);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <label htmlFor={name} className="field-label">
        {label}
      </label>

      <div className="flex flex-wrap items-start gap-4">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-sm border border-ink-line bg-ink">
          {url ? (
            <Image src={url} alt="" fill sizes="96px" className="object-cover" unoptimized />
          ) : (
            <span className="flex h-full items-center justify-center text-[11px] text-cream-dim/50">
              No image
            </span>
          )}
        </div>

        <div className="min-w-[240px] flex-1">
          <input
            id={name}
            name={name}
            value={url}
            onChange={(event) => {
              setUrl(event.target.value);
              setStoragePath('');
            }}
            placeholder="https://…"
            className="field"
          />
          {pathName && <input type="hidden" name={pathName} value={storagePath} />}

          {supabase ? (
            <>
              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) void upload(file);
                  event.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={uploading}
                className={cx('btn-ghost mt-3 !px-4 !py-2.5 !text-[11px]')}
              >
                {uploading ? (
                  <>
                    <SpinnerIcon width={15} height={15} /> Uploading
                  </>
                ) : (
                  <>
                    <UploadIcon width={15} height={15} /> Upload image
                  </>
                )}
              </button>
            </>
          ) : (
            <p className="mt-2 text-[12px] text-cream-dim/70">
              Paste an image URL. File uploads need Supabase Storage configured.
            </p>
          )}

          {hint && <p className="mt-2 text-[12px] text-cream-dim/70">{hint}</p>}
          {error && <p className="error-text">{error}</p>}
        </div>
      </div>
    </div>
  );
}
