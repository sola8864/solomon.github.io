import { ActionForm, Collapsible, DeleteForm } from '@/components/admin/Ui';
import {
  AdminCard,
  EmptyState,
  FieldRow,
  PageTitle,
  SelectField,
  TextArea,
  TextField,
  Toggle,
} from '@/components/admin/Fields';
import { ImageField } from '@/components/admin/ImageField';
import {
  deleteCategoryAction,
  deleteServiceAction,
  saveCategoryAction,
  saveServiceAction,
} from '@/app/admin/actions';
import { getCategories, getServices } from '@/lib/data/services';
import { getSettings } from '@/lib/data/settings';
import { formatPrice } from '@/lib/format';
import { formatDuration } from '@/lib/time';
import type { Service, ServiceCategory } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminServicesPage() {
  const [categories, services, settings] = await Promise.all([
    getCategories(),
    getServices({ activeOnly: false }),
    getSettings(),
  ]);

  return (
    <>
      <PageTitle
        eyebrow="Menu editor"
        title="Services"
        description="Anything you change here appears on the public menu and in the booking form straight away."
      />

      <div className="space-y-6">
        <AdminCard title="Add a service" description="Give it a category so it lands in the right block on the menu.">
          <ServiceForm categories={categories} currencySymbol={settings.currency_symbol} />
        </AdminCard>

        <AdminCard title={`Services (${services.length})`} description="Click a service to edit or remove it.">
          {services.length === 0 ? (
            <EmptyState>No services yet. Add your first one above.</EmptyState>
          ) : (
            <div>
              {services.map((service) => (
                <Collapsible
                  key={service.id}
                  title={service.name}
                  subtitle={`${formatPrice(service.price_cents, settings.currency_symbol)} · ${formatDuration(
                    service.duration_minutes,
                  )} · ${categories.find((category) => category.id === service.category_id)?.name ?? 'No category'}`}
                  badge={
                    <span className="flex gap-2">
                      {service.is_featured && (
                        <span className="rounded-full border border-gold/40 px-2.5 py-0.5 text-[10px] uppercase tracking-[0.12em] text-gold">
                          Featured
                        </span>
                      )}
                      {!service.is_active && (
                        <span className="rounded-full border border-ink-line px-2.5 py-0.5 text-[10px] uppercase tracking-[0.12em] text-cream-dim">
                          Hidden
                        </span>
                      )}
                    </span>
                  }
                >
                  <ServiceForm
                    categories={categories}
                    currencySymbol={settings.currency_symbol}
                    service={service}
                  />
                  <div className="mt-6 border-t border-ink-line pt-5">
                    <DeleteForm
                      action={deleteServiceAction}
                      id={service.id}
                      label="Delete service"
                      confirmMessage="Delete this service? Past bookings keep their record."
                    />
                  </div>
                </Collapsible>
              ))}
            </div>
          )}
        </AdminCard>

        <AdminCard title="Categories" description="Categories set the order and grouping of the public menu.">
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <h3 className="field-label">Add a category</h3>
              <ActionForm action={saveCategoryAction} submitLabel="Add category" resetOnSuccess>
                <FieldRow>
                  <TextField label="Name" name="name" required />
                  <TextField label="Order" name="sort_order" type="number" min={0} defaultValue={0} />
                </FieldRow>
                <TextArea label="Description" name="description" rows={2} className="mt-5" />
              </ActionForm>
            </div>

            <div>
              <h3 className="field-label">Existing</h3>
              {categories.length === 0 ? (
                <EmptyState>No categories yet.</EmptyState>
              ) : (
                <div className="rounded-sm border border-ink-line px-5">
                  {categories.map((category) => (
                    <Collapsible
                      key={category.id}
                      title={category.name}
                      subtitle={`${services.filter((service) => service.category_id === category.id).length} services`}
                    >
                      <CategoryForm category={category} />
                      <div className="mt-6 border-t border-ink-line pt-5">
                        <DeleteForm
                          action={deleteCategoryAction}
                          id={category.id}
                          label="Delete category"
                          confirmMessage="Delete this category? Its services stay, uncategorised."
                        />
                      </div>
                    </Collapsible>
                  ))}
                </div>
              )}
            </div>
          </div>
        </AdminCard>
      </div>
    </>
  );
}

function ServiceForm({
  categories,
  currencySymbol,
  service,
}: {
  categories: ServiceCategory[];
  currencySymbol: string;
  service?: Service;
}) {
  return (
    <ActionForm
      action={saveServiceAction}
      submitLabel={service ? 'Save service' : 'Add service'}
      resetOnSuccess={!service}
    >
      {service && <input type="hidden" name="id" value={service.id} />}

      <FieldRow>
        <TextField label="Name" name="name" defaultValue={service?.name} required />
        <SelectField label="Category" name="category_id" defaultValue={service?.category_id ?? ''}>
          <option value="">No category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </SelectField>
      </FieldRow>

      <TextArea
        label="Description"
        name="description"
        rows={2}
        defaultValue={service?.description ?? ''}
        className="mt-5"
      />

      <FieldRow className="mt-5 sm:grid-cols-3">
        <TextField
          label={`Price (${currencySymbol})`}
          name="price"
          inputMode="decimal"
          defaultValue={service ? (service.price_cents / 100).toFixed(2) : ''}
          placeholder="28.00"
          required
        />
        <TextField
          label="Duration (minutes)"
          name="duration_minutes"
          type="number"
          min={5}
          step={5}
          defaultValue={service?.duration_minutes ?? 30}
          required
        />
        <TextField
          label="Order"
          name="sort_order"
          type="number"
          min={0}
          defaultValue={service?.sort_order ?? 0}
        />
      </FieldRow>

      <div className="mt-5">
        <ImageField
          label="Image (optional)"
          bucket="services"
          defaultValue={service?.image_url}
          hint="Shown on the home page service cards."
        />
      </div>

      <FieldRow className="mt-5">
        <Toggle label="Active" name="is_active" defaultChecked={service ? service.is_active : true} hint="Hidden services cannot be booked." />
        <Toggle
          label="Featured on the home page"
          name="is_featured"
          defaultChecked={service?.is_featured ?? false}
        />
      </FieldRow>
    </ActionForm>
  );
}

function CategoryForm({ category }: { category: ServiceCategory }) {
  return (
    <ActionForm action={saveCategoryAction} submitLabel="Save category">
      <input type="hidden" name="id" value={category.id} />
      <FieldRow>
        <TextField label="Name" name="name" defaultValue={category.name} required />
        <TextField
          label="Order"
          name="sort_order"
          type="number"
          min={0}
          defaultValue={category.sort_order}
        />
      </FieldRow>
      <TextArea
        label="Description"
        name="description"
        rows={2}
        defaultValue={category.description ?? ''}
        className="mt-5"
      />
    </ActionForm>
  );
}
