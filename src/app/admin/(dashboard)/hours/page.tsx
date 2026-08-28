import { ActionForm, DeleteForm } from '@/components/admin/Ui';
import { AdminCard, EmptyState, FieldRow, PageTitle, SelectField, TextField } from '@/components/admin/Fields';
import { addTimeOffAction, deleteTimeOffAction, saveBarberScheduleAction, saveWorkingHoursAction } from '@/app/admin/actions';
import { getBarberSchedules, getTimeOff, getWorkingHours } from '@/lib/data/availability';
import { getBarbers } from '@/lib/data/barbers';
import { getSettings } from '@/lib/data/settings';
import { DAY_NAMES, formatShortDate, todayISO } from '@/lib/time';

export const dynamic = 'force-dynamic';

/** Monday-first order for the editors; the data itself stays 0 = Sunday. */
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

export default async function AdminHoursPage() {
  const [hours, barbers, schedules, timeOff, settings] = await Promise.all([
    getWorkingHours(),
    getBarbers({ activeOnly: false }),
    getBarberSchedules(),
    getTimeOff(),
    getSettings(),
  ]);

  const today = todayISO(settings.timezone);

  return (
    <>
      <PageTitle
        eyebrow="Availability"
        title="Hours & Time Off"
        description="Shop hours set the outer limit for every booking. A barber's own schedule can only narrow it, never extend it."
      />

      <div className="space-y-6">
        <AdminCard title="Shop opening hours" description="Shown in the footer and on the contact page.">
          <ActionForm action={saveWorkingHoursAction} submitLabel="Save hours">
            <div className="space-y-3">
              {WEEK_ORDER.map((day) => {
                const row = hours.find((entry) => entry.day_of_week === day);
                return (
                  <div
                    key={day}
                    className="grid items-center gap-3 rounded-sm border border-ink-line px-4 py-3 sm:grid-cols-[140px_1fr_1fr_auto]"
                  >
                    <span className="text-sm text-cream">{DAY_NAMES[day]}</span>

                    <label className="flex items-center gap-2 text-[13px] text-cream-dim">
                      <span className="w-12">Opens</span>
                      <input
                        type="time"
                        name={`opens_at_${day}`}
                        defaultValue={row?.opens_at ?? '09:00'}
                        className="field !py-2"
                      />
                    </label>

                    <label className="flex items-center gap-2 text-[13px] text-cream-dim">
                      <span className="w-12">Closes</span>
                      <input
                        type="time"
                        name={`closes_at_${day}`}
                        defaultValue={row?.closes_at ?? '19:00'}
                        className="field !py-2"
                      />
                    </label>

                    <label className="flex items-center gap-2 text-[13px] text-cream-dim">
                      <input
                        type="checkbox"
                        name={`is_closed_${day}`}
                        defaultChecked={row?.is_closed ?? false}
                        className="h-4 w-4 accent-[#C9A227]"
                      />
                      Closed
                    </label>
                  </div>
                );
              })}
            </div>
          </ActionForm>
        </AdminCard>

        {barbers.length > 0 && (
          <AdminCard
            title="Barber schedules"
            description="Leave a barber untouched to have them follow the shop hours exactly."
          >
            <div className="space-y-8">
              {barbers.map((barber) => (
                <div key={barber.id} className="rounded-sm border border-ink-line p-5">
                  <h3 className="heading-md text-base">{barber.name}</h3>

                  <ActionForm action={saveBarberScheduleAction} submitLabel={`Save ${barber.name}'s week`}>
                    <input type="hidden" name="barber_id" value={barber.id} />

                    <div className="mt-5 grid gap-2 sm:grid-cols-2 xl:grid-cols-4">
                      {WEEK_ORDER.map((day) => {
                        const schedule = schedules.find(
                          (entry) => entry.barber_id === barber.id && entry.day_of_week === day,
                        );
                        const shopDay = hours.find((entry) => entry.day_of_week === day);
                        return (
                          <div key={day} className="rounded-sm border border-ink-line p-3">
                            <label className="flex items-center gap-2 text-[13px] text-cream">
                              <input
                                type="checkbox"
                                name={`is_working_${day}`}
                                defaultChecked={schedule ? schedule.is_working : !shopDay?.is_closed}
                                className="h-4 w-4 accent-[#C9A227]"
                              />
                              {DAY_NAMES[day].slice(0, 3)}
                            </label>
                            <div className="mt-2 space-y-1.5">
                              <input
                                type="time"
                                name={`starts_at_${day}`}
                                defaultValue={schedule?.starts_at ?? shopDay?.opens_at ?? '09:00'}
                                aria-label={`${barber.name} start time on ${DAY_NAMES[day]}`}
                                className="field !py-1.5 !text-[13px]"
                              />
                              <input
                                type="time"
                                name={`ends_at_${day}`}
                                defaultValue={schedule?.ends_at ?? shopDay?.closes_at ?? '19:00'}
                                aria-label={`${barber.name} end time on ${DAY_NAMES[day]}`}
                                className="field !py-1.5 !text-[13px]"
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </ActionForm>
                </div>
              ))}
            </div>
          </AdminCard>
        )}

        <AdminCard
          title="Holidays & time off"
          description="Block out a date range for the whole shop or for one barber. Blocked dates disappear from the booking calendar."
        >
          <div className="grid gap-8 lg:grid-cols-2">
            <ActionForm action={addTimeOffAction} submitLabel="Add time off" resetOnSuccess>
              <FieldRow>
                <TextField label="From" name="starts_on" type="date" defaultValue={today} required />
                <TextField label="To" name="ends_on" type="date" defaultValue={today} />
              </FieldRow>
              <FieldRow className="mt-5">
                <SelectField label="Applies to" name="barber_id" defaultValue="shop">
                  <option value="shop">The whole shop</option>
                  {barbers.map((barber) => (
                    <option key={barber.id} value={barber.id}>
                      {barber.name}
                    </option>
                  ))}
                </SelectField>
                <TextField label="Reason" name="reason" placeholder="Bank holiday" />
              </FieldRow>
            </ActionForm>

            <div>
              <h3 className="field-label">Booked out</h3>
              {timeOff.length === 0 ? (
                <EmptyState>Nothing blocked out.</EmptyState>
              ) : (
                <ul className="divide-y divide-ink-line rounded-sm border border-ink-line px-5">
                  {timeOff.map((entry) => (
                    <li key={entry.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                      <div>
                        <p className="text-sm text-cream">
                          {formatShortDate(entry.starts_on, settings.timezone)}
                          {entry.ends_on !== entry.starts_on &&
                            ` – ${formatShortDate(entry.ends_on, settings.timezone)}`}
                        </p>
                        <p className="mt-0.5 text-[13px] text-cream-dim">
                          {entry.barber_id
                            ? (barbers.find((barber) => barber.id === entry.barber_id)?.name ?? 'A barber')
                            : 'Whole shop'}
                          {entry.reason && ` · ${entry.reason}`}
                        </p>
                      </div>
                      <DeleteForm
                        action={deleteTimeOffAction}
                        id={entry.id}
                        label="Remove"
                        confirmMessage="Remove this block?"
                      />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </AdminCard>
      </div>
    </>
  );
}
