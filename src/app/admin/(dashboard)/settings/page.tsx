import { ActionForm } from '@/components/admin/Ui';
import { AdminCard, FieldRow, PageTitle, TextArea, TextField } from '@/components/admin/Fields';
import { ImageField } from '@/components/admin/ImageField';
import { saveSettingsAction } from '@/app/admin/actions';
import { getSettings } from '@/lib/data/settings';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  const settings = await getSettings();

  return (
    <>
      <PageTitle
        eyebrow="Configuration"
        title="Shop Settings"
        description="Everything the public site says about the shop lives here — nothing is hardcoded."
      />

      <ActionForm action={saveSettingsAction} submitLabel="Save all settings" className="space-y-6">
        <AdminCard title="Identity">
          <FieldRow>
            <TextField label="Shop name" name="shop_name" defaultValue={settings.shop_name} required />
            <TextField label="Tagline" name="tagline" defaultValue={settings.tagline} required />
          </FieldRow>
        </AdminCard>

        <AdminCard title="Home page hero" description="The full-screen panel at the top of the home page.">
          <FieldRow>
            <TextField label="Heading" name="hero_heading" defaultValue={settings.hero_heading} required />
            <TextField
              label="Sub-heading"
              name="hero_subheading"
              defaultValue={settings.hero_subheading}
              required
            />
          </FieldRow>
          <div className="mt-5">
            <ImageField
              label="Background image"
              name="hero_image_url"
              bucket="gallery"
              defaultValue={settings.hero_image_url}
              hint="Landscape, at least 1600px wide. A dark overlay keeps the text readable."
            />
          </div>
        </AdminCard>

        <AdminCard title="About section">
          <TextField label="Heading" name="about_heading" defaultValue={settings.about_heading} />
          <TextArea
            label="Body"
            name="about_body"
            rows={7}
            defaultValue={settings.about_body}
            className="mt-5"
            hint="Leave a blank line between paragraphs."
          />
        </AdminCard>

        <AdminCard title="Contact & address">
          <FieldRow>
            <TextField label="Address line 1" name="address_line1" defaultValue={settings.address_line1} />
            <TextField label="Address line 2" name="address_line2" defaultValue={settings.address_line2} />
            <TextField label="City" name="city" defaultValue={settings.city} />
            <TextField label="Postcode" name="postcode" defaultValue={settings.postcode} />
            <TextField label="Country" name="country" defaultValue={settings.country} />
            <TextField label="Phone" name="phone" defaultValue={settings.phone} />
            <TextField label="Email" name="email" type="email" defaultValue={settings.email} />
            <TextField
              label="Google Maps embed URL"
              name="maps_embed_url"
              defaultValue={settings.maps_embed_url ?? ''}
              hint="Google Maps → Share → Embed a map → copy the src value."
            />
          </FieldRow>
        </AdminCard>

        <AdminCard title="Social links" description="Leave a field empty to hide that icon.">
          <FieldRow>
            <TextField label="Instagram" name="instagram_url" defaultValue={settings.instagram_url ?? ''} />
            <TextField label="Facebook" name="facebook_url" defaultValue={settings.facebook_url ?? ''} />
            <TextField label="TikTok" name="tiktok_url" defaultValue={settings.tiktok_url ?? ''} />
            <TextField label="WhatsApp" name="whatsapp_url" defaultValue={settings.whatsapp_url ?? ''} />
          </FieldRow>
        </AdminCard>

        <AdminCard title="Booking rules" description="These control the times customers are offered.">
          <FieldRow className="sm:grid-cols-3">
            <TextField
              label="Slot spacing (minutes)"
              name="booking_slot_minutes"
              type="number"
              min={5}
              step={5}
              defaultValue={settings.booking_slot_minutes}
              hint="How far apart the offered start times are."
            />
            <TextField
              label="Minimum notice (hours)"
              name="booking_lead_hours"
              type="number"
              min={0}
              defaultValue={settings.booking_lead_hours}
              hint="Stops same-minute bookings."
            />
            <TextField
              label="Book ahead (days)"
              name="booking_horizon_days"
              type="number"
              min={1}
              defaultValue={settings.booking_horizon_days}
            />
          </FieldRow>
          <FieldRow className="mt-5">
            <TextField
              label="Currency symbol"
              name="currency_symbol"
              defaultValue={settings.currency_symbol}
              maxLength={3}
            />
            <TextField
              label="Timezone"
              name="timezone"
              defaultValue={settings.timezone}
              hint="An IANA name, e.g. Europe/London or America/New_York."
            />
          </FieldRow>
        </AdminCard>
      </ActionForm>
    </>
  );
}
