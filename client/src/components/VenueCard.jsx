import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, GitCompare, Heart, MapPin, Sparkles, Users } from 'lucide-react';
import LazyImage from './LazyImage';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';

export default function VenueCard({ venue }) {
  const { hasVenue, toggleVenue } = useWishlist();
  const { has, toggle } = useCompare();
  const loved = hasVenue(venue._id);
  const images = Array.isArray(venue.images) && venue.images.length > 0 ? venue.images : [{ url: '' }];
  const hasMultiple = images.length > 1;
  const [imgIdx, setImgIdx] = useState(0);
  const touchStartX = useRef(null);

  useEffect(() => {
    setImgIdx(0);
  }, [venue._id]);

  const safeIdx = imgIdx < images.length ? imgIdx : 0;
  const currentSrc = images[safeIdx]?.url || '';
  const quoteHref = `/get-quote?venue=${encodeURIComponent(venue.name)}&city=${encodeURIComponent(venue.city || '')}`;

  const prevImg = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    setImgIdx((i) => (i - 1 + images.length) % images.length);
  };

  const nextImg = (e) => {
    e?.preventDefault();
    e?.stopPropagation();
    setImgIdx((i) => (i + 1) % images.length);
  };

  const onTouchStart = (e) => {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };

  const onTouchEnd = (e) => {
    if (!hasMultiple || touchStartX.current === null) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartX.current;
    const dx = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 35) {
      if (dx < 0) setImgIdx((i) => (i + 1) % images.length);
      else setImgIdx((i) => (i - 1 + images.length) % images.length);
    }
  };

  return (
    <article className="card group transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl">
      <div
        className="relative h-56 overflow-hidden"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <Link to={`/venues/${venue.slug}`} className="block h-full w-full">
          <LazyImage
            src={currentSrc}
            alt={venue.name}
            width={800}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </Link>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/55 to-transparent" />

        {venue.featured && (
          <div className="absolute left-3 top-3">
            <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#C9A24B] to-[#E2C275] px-2.5 py-1 text-[11px] font-semibold text-wine shadow-sm">
              <Sparkles size={11} /> Featured
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={() => toggleVenue(venue._id)}
          className="absolute right-3 top-3 z-10 rounded-full bg-white/90 p-2 shadow-sm transition hover:scale-110"
          aria-label="Wishlist"
        >
          <Heart size={16} className={loved ? 'fill-maroon text-maroon' : 'text-maroon'} />
        </button>

        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={prevImg}
              aria-label="Previous venue photo"
              className="absolute left-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/50 p-1.5 text-white opacity-85 transition hover:bg-wine sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={nextImg}
              aria-label="Next venue photo"
              className="absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full bg-black/50 p-1.5 text-white opacity-85 transition hover:bg-wine sm:opacity-0 sm:group-hover:opacity-100"
            >
              <ChevronRight size={16} />
            </button>

            <div className="absolute bottom-2.5 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5">
              {images.slice(0, 6).map((img, i) => (
                <button
                  key={img._id || i}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setImgIdx(i);
                  }}
                  aria-label={`Photo ${i + 1}`}
                  className={`h-1.5 rounded-full transition-all ${
                    safeIdx === i ? 'w-4 bg-[#E2C275]' : 'w-1.5 bg-white/70 hover:bg-white'
                  }`}
                />
              ))}
            </div>
            <span className="pointer-events-none absolute bottom-2 right-2.5 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-medium text-white">
              {safeIdx + 1}/{images.length}
            </span>
          </>
        )}
      </div>

      <div className="space-y-2.5 p-5">
        <Link
          to={`/venues/${venue.slug}`}
          className="block truncate font-playfair text-xl font-semibold text-maroon hover:underline"
        >
          {venue.name}
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-wine/75">
          <span className="flex items-center gap-1 font-medium">
            <MapPin size={14} className="text-gold" /> {venue.city}
          </span>
          <span className="flex items-center gap-1">
            <Users size={14} className="text-gold" /> {venue.capacityMin}–{venue.capacityMax} guests
          </span>
        </div>

        <div className="border-t border-blush pt-2.5">
          <Link to={quoteHref} className="btn-gold w-full py-2 text-xs">
            <Sparkles size={13} /> Request Price
          </Link>
        </div>

        <div className="flex gap-2 pt-0.5">
          <Link
            to={`/venues/${venue.slug}`}
            className="btn-outline flex-1 border-maroon/30 py-2 text-center text-xs hover:bg-maroon hover:text-cream"
          >
            View
          </Link>
          <button
            type="button"
            onClick={() => toggle(venue._id)}
            className={`btn-outline flex-1 py-2 text-xs ${has(venue._id) ? 'bg-gold/30' : ''}`}
          >
            <GitCompare size={14} /> Compare
          </button>
        </div>
      </div>
    </article>
  );
}
