import { useState } from 'react';
import { ExternalLink } from 'lucide-react';

export function isValidGoogleFormUrl(url) {
  return typeof url === 'string' && /^https:\/\/docs\.google\.com\/forms(\/|$)/i.test(url.trim());
}

function toEmbedUrl(url) {
  try {
    const u = new URL(url.trim());
    if (!u.searchParams.has('embedded')) {
      u.searchParams.set('embedded', 'true');
    }
    return u.toString();
  } catch {
    return url;
  }
}

export default function GoogleFormEmbed({ url, title }) {
  const [loaded, setLoaded] = useState(false);

  if (!isValidGoogleFormUrl(url)) return null;

  const cleanUrl = url.trim();
  const embedSrc = toEmbedUrl(cleanUrl);

  return (
    <div className="rounded-2xl bg-white p-4 shadow-card sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-playfair text-2xl text-maroon">{title || 'Wedding Planning Form'}</h3>
        <a
          href={cleanUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-maroon underline hover:text-wine"
        >
          Open form in new tab <ExternalLink size={14} />
        </a>
      </div>

      <div className="relative overflow-hidden rounded-2xl bg-blush/40">
        {!loaded && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-cream/90 text-sm text-maroon">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-gold border-t-maroon" />
            <span>Loading form…</span>
          </div>
        )}
        <iframe
          title={title || 'Google Form'}
          src={embedSrc}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          className="min-h-[700px] w-full rounded-2xl border-0"
        />
      </div>
    </div>
  );
}
