import { ActionForm } from '@/components/admin/Ui';
import { AdminCard, PageTitle, TextField, Toggle } from '@/components/admin/Fields';
import { ImageField } from '@/components/admin/ImageField';
import { GalleryManager } from '@/components/admin/GalleryManager';
import { saveGalleryImageAction } from '@/app/admin/actions';
import { getGallery } from '@/lib/data/gallery';

export const dynamic = 'force-dynamic';

export default async function AdminGalleryPage() {
  const images = await getGallery({ publishedOnly: false });

  return (
    <>
      <PageTitle
        eyebrow="Media"
        title="Gallery"
        description="Upload your work, give each shot an alt description, and drag the cards to set the order visitors see."
      />

      <div className="space-y-6">
        <AdminCard title="Add an image" description="JPEG, PNG or WebP up to 8MB. Landscape and portrait both work.">
          <ActionForm action={saveGalleryImageAction} submitLabel="Add to gallery" resetOnSuccess>
            <ImageField label="Image" name="url" bucket="gallery" pathName="storage_path" />

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <TextField label="Caption" name="caption" placeholder="Skin fade, textured top" />
              <TextField
                label="Alt text"
                name="alt_text"
                placeholder="Close-up of a freshly cut skin fade"
                hint="Describe the photo for screen readers."
              />
            </div>

            <div className="mt-5">
              <Toggle label="Publish straight away" name="is_published" defaultChecked />
            </div>
          </ActionForm>
        </AdminCard>

        <AdminCard title={`Images (${images.length})`}>
          <GalleryManager images={images} />
        </AdminCard>
      </div>
    </>
  );
}
