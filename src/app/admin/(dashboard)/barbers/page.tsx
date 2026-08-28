import { ActionForm, Collapsible, DeleteForm } from '@/components/admin/Ui';
import {
  AdminCard,
  EmptyState,
  FieldRow,
  PageTitle,
  TextArea,
  TextField,
  Toggle,
} from '@/components/admin/Fields';
import { ImageField } from '@/components/admin/ImageField';
import { deleteBarberAction, saveBarberAction } from '@/app/admin/actions';
import { getBarbers } from '@/lib/data/barbers';
import type { Barber } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminBarbersPage() {
  const barbers = await getBarbers({ activeOnly: false });

  return (
    <>
      <PageTitle
        eyebrow="Team"
        title="Barbers"
        description="Turn a barber inactive to take them off the public team page and out of the booking form without deleting their history."
      />

      <div className="space-y-6">
        <AdminCard title="Add a barber">
          <BarberForm />
        </AdminCard>

        <AdminCard title={`Team (${barbers.length})`}>
          {barbers.length === 0 ? (
            <EmptyState>No barbers yet. Add your first one above.</EmptyState>
          ) : (
            <div>
              {barbers.map((barber) => (
                <Collapsible
                  key={barber.id}
                  title={barber.name}
                  subtitle={barber.specialty ?? 'No speciality set'}
                  badge={
                    !barber.is_active ? (
                      <span className="rounded-full border border-ink-line px-2.5 py-0.5 text-[10px] uppercase tracking-[0.12em] text-cream-dim">
                        Inactive
                      </span>
                    ) : null
                  }
                >
                  <BarberForm barber={barber} />
                  <div className="mt-6 border-t border-ink-line pt-5">
                    <DeleteForm
                      action={deleteBarberAction}
                      id={barber.id}
                      label="Delete barber"
                      confirmMessage="Delete this barber? Turning them inactive is usually better."
                    />
                  </div>
                </Collapsible>
              ))}
            </div>
          )}
        </AdminCard>
      </div>
    </>
  );
}

function BarberForm({ barber }: { barber?: Barber }) {
  return (
    <ActionForm
      action={saveBarberAction}
      submitLabel={barber ? 'Save barber' : 'Add barber'}
      resetOnSuccess={!barber}
    >
      {barber && <input type="hidden" name="id" value={barber.id} />}

      <FieldRow>
        <TextField label="Name" name="name" defaultValue={barber?.name} required />
        <TextField
          label="Speciality"
          name="specialty"
          defaultValue={barber?.specialty ?? ''}
          placeholder="Skin fades & classic cuts"
        />
      </FieldRow>

      <TextArea label="Bio" name="bio" rows={3} defaultValue={barber?.bio ?? ''} className="mt-5" />

      <FieldRow className="mt-5">
        <TextField
          label="Years of experience"
          name="years_experience"
          type="number"
          min={0}
          defaultValue={barber?.years_experience ?? ''}
        />
        <TextField
          label="Order"
          name="sort_order"
          type="number"
          min={0}
          defaultValue={barber?.sort_order ?? 0}
        />
      </FieldRow>

      <div className="mt-5">
        <ImageField label="Photo" name="photo_url" bucket="barbers" defaultValue={barber?.photo_url} />
      </div>

      <div className="mt-5">
        <Toggle
          label="Active"
          name="is_active"
          defaultChecked={barber ? barber.is_active : true}
          hint="Inactive barbers are hidden from the site and cannot be booked."
        />
      </div>
    </ActionForm>
  );
}
