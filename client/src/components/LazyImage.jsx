import { useState } from 'react';
import { mediaUrl } from '../api/axios';

const FALLBACK = 'https://images.unsplash.com/photo-1606800052052-a08af7148866?w=1200&q=80';

export default function LazyImage({ src, alt, className = '' }) {
  const [url, setUrl] = useState(mediaUrl(src));
  return (
    <img
      src={url}
      alt={alt || ''}
      loading="lazy"
      className={className}
      onError={() => setUrl(FALLBACK)}
    />
  );
}
