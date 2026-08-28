import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from '@/components/ui/Icons';
import type { ShopSettings } from '@/lib/types';
import { cx } from '@/lib/format';

export function SocialLinks({ settings, className }: { settings: ShopSettings; className?: string }) {
  const links = [
    { href: settings.instagram_url, label: 'Instagram', Icon: InstagramIcon },
    { href: settings.facebook_url, label: 'Facebook', Icon: FacebookIcon },
    { href: settings.tiktok_url, label: 'TikTok', Icon: TikTokIcon },
    { href: settings.whatsapp_url, label: 'WhatsApp', Icon: WhatsAppIcon },
  ].filter((link): link is { href: string; label: string; Icon: typeof InstagramIcon } =>
    Boolean(link.href),
  );

  if (links.length === 0) return null;

  return (
    <ul className={cx('flex items-center gap-3', className)}>
      {links.map(({ href, label, Icon }) => (
        <li key={label}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className="flex h-10 w-10 items-center justify-center rounded-sm border border-ink-line text-cream-dim transition-all duration-300 hover:border-gold/60 hover:text-gold"
          >
            <Icon />
          </a>
        </li>
      ))}
    </ul>
  );
}
