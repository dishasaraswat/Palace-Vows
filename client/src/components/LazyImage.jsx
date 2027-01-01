import { useEffect, useState } from 'react';
import { FALLBACK_IMAGE, SVG_FALLBACK, mediaUrl } from '../api/axios';

export default function LazyImage({ src, alt, className = '', width = 1200 }) {
  const [url, setUrl] = useState(mediaUrl(src, width));

  useEffect(() => {
    setUrl(mediaUrl(src, width));
  }, [src, width]);

  const handleError = () => {
    if (url === SVG_FALLBACK) return;
    if (url === FALLBACK_IMAGE) {
      setUrl(SVG_FALLBACK);
    } else {
      setUrl(FALLBACK_IMAGE);
    }
  };

  return (
    <img
      src={url}
      alt={alt || ''}
      loading="lazy"
      className={className}
      onError={handleError}
    />
  );
}
