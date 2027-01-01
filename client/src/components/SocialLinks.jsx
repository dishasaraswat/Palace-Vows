import { Facebook, Instagram, MessageCircle, Youtube } from 'lucide-react';
import { buildWhatsAppHref } from '../utils/formValidation';

export default function SocialLinks({ settings, variant = 'light', className = '' }) {
  const s = settings || {};
  const waHref = buildWhatsAppHref(s.whatsapp);

  const items = [
    { key: 'instagram', href: String(s.socials?.instagram || '').trim(), label: 'Instagram', icon: Instagram },
    { key: 'facebook', href: String(s.socials?.facebook || '').trim(), label: 'Facebook', icon: Facebook },
    { key: 'youtube', href: String(s.socials?.youtube || '').trim(), label: 'YouTube', icon: Youtube },
    { key: 'whatsapp', href: waHref, label: 'WhatsApp', icon: MessageCircle },
  ].filter((item) => Boolean(item.href));

  if (items.length === 0) return null;

  const btnClass =
    variant === 'dark'
      ? 'flex h-9 w-9 items-center justify-center rounded-full border border-gold/40 bg-maroon/60 text-[#E2C275] transition hover:border-goldLight hover:bg-gradient-to-r hover:from-[#C9A24B] hover:to-[#E2C275] hover:text-wine'
      : 'flex h-10 w-10 items-center justify-center rounded-full border border-gold/50 bg-blush/60 text-maroon transition hover:border-gold hover:bg-gradient-to-r hover:from-[#C9A24B] hover:to-[#E2C275] hover:text-wine';

  return (
    <div className={`flex flex-wrap gap-2.5 ${className}`}>
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <a
            key={item.key}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.label}
            title={item.label}
            className={btnClass}
          >
            <Icon size={variant === 'dark' ? 16 : 17} />
          </a>
        );
      })}
    </div>
  );
}
