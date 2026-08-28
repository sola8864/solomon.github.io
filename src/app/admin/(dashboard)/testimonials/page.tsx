import { ActionForm, Collapsible, DeleteForm } from '@/components/admin/Ui';
import { AdminCard, EmptyState, FieldRow, PageTitle, TextArea, TextField, Toggle } from '@/components/admin/Fields';
import { StarIcon } from '@/components/ui/Icons';
import { deleteTestimonialAction, saveTestimonialAction } from '@/app/admin/actions';
import { getTestimonials } from '@/lib/data/testimonials';
import type { Testimonial } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function AdminTestimonialsPage() {
  const testimonials = await getTestimonials({ publishedOnly: false });

  return (
    <>
      <PageTitle
        eyebrow="Social proof"
        title="Reviews"
        description="These run in the carousel on the home page. Keep them short — two or three sentences reads best."
      />

      <div className="space-y-6">
        <AdminCard title="Add a review">
          <TestimonialForm />
        </AdminCard>

        <AdminCard title={`Reviews (${testimonials.length})`}>
          {testimonials.length === 0 ? (
            <EmptyState>No reviews yet.</EmptyState>
          ) : (
            <div>
              {testimonials.map((testimonial) => (
                <Collapsible
                  key={testimonial.id}
                  title={testimonial.author_name}
                  subtitle={testimonial.quote}
                  badge={
                    <span className="flex items-center gap-0.5 text-gold" aria-label={`${testimonial.rating} stars`}>
                      {Array.from({ length: testimonial.rating }, (_, index) => (
                        <StarIcon key={index} width={13} height={13} className="fill-gold" />
                      ))}
                    </span>
                  }
                >
                  <TestimonialForm testimonial={testimonial} />
                  <div className="mt-6 border-t border-ink-line pt-5">
                    <DeleteForm
                      action={deleteTestimonialAction}
                      id={testimonial.id}
                      label="Delete review"
                      confirmMessage="Delete this review?"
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

function TestimonialForm({ testimonial }: { testimonial?: Testimonial }) {
  return (
    <ActionForm
      action={saveTestimonialAction}
      submitLabel={testimonial ? 'Save review' : 'Add review'}
      resetOnSuccess={!testimonial}
    >
      {testimonial && <input type="hidden" name="id" value={testimonial.id} />}

      <FieldRow>
        <TextField label="Customer name" name="author_name" defaultValue={testimonial?.author_name} required />
        <TextField
          label="Service"
          name="service_label"
          defaultValue={testimonial?.service_label ?? ''}
          placeholder="Skin Fade"
        />
      </FieldRow>

      <TextArea label="Quote" name="quote" rows={3} defaultValue={testimonial?.quote} required className="mt-5" />

      <FieldRow className="mt-5">
        <TextField
          label="Rating (1–5)"
          name="rating"
          type="number"
          min={1}
          max={5}
          defaultValue={testimonial?.rating ?? 5}
        />
        <TextField
          label="Order"
          name="sort_order"
          type="number"
          min={0}
          defaultValue={testimonial?.sort_order ?? 0}
        />
      </FieldRow>

      <div className="mt-5">
        <Toggle label="Published" name="is_published" defaultChecked={testimonial ? testimonial.is_published : true} />
      </div>
    </ActionForm>
  );
}
