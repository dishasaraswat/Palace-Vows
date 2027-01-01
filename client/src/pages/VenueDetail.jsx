import { useCallback, useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, GitCompare, Heart, Images, Sparkles, Star, X } from 'lucide-react';
import api, { mediaUrl, onImgError } from '../api/axios';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';
import LazyImage from '../components/LazyImage';
import VenueCard from '../components/VenueCard';
import EnquiryForm from '../components/EnquiryForm';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';

export default function VenueDetail() {
  const { slug } = useParams();
  const { hasVenue, toggleVenue } = useWishlist();
  const { has: hasCompare, toggle: toggleCompare } = useCompare();
  const [payload, setPayload] = useState(null);
  const [error, setError] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const touchStartX = useRef(null);

  useEffect(() => {
    setPayload(null);
    setActiveIdx(0);
    setLightboxOpen(false);
    api
      .get(`/venues/slug/${slug}`)
      .then((r) => setPayload(r.data))
      .catch(() => setError('Venue not found'));
  }, [slug]);

  const images =
    Array.isArray(payload?.venue?.images) && payload.venue.images.length > 0
      ? payload.venue.images
      : [{ url: '' }];
  const photoCount = images.length;

  const prevPhoto = useCallback(() => {
    setActiveIdx((i) => (i - 1 + photoCount) % photoCount);
  }, [photoCount]);

  const nextPhoto = useCallback(() => {
    setActiveIdx((i) => (i + 1) % photoCount);
  }, [photoCount]);

  useEffect(() => {
    if (!lightboxOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      else if (e.key === 'ArrowLeft') prevPhoto();
      else if (e.key === 'ArrowRight') nextPhoto();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxOpen, prevPhoto, nextPhoto]);

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (photoCount <= 1 || touchStartX.current === null) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartX.current;
    const dx = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 40) {
      if (dx < 0) nextPhoto();
      else prevPhoto();
    }
  };

  if (error) {
    return (
      <div className="p-10">
        <EmptyState title={error} />
      </div>
    );
  }
  if (!payload) return <Spinner />;

  const { venue, similar } = payload;
  const safeIdx = activeIdx < images.length ? activeIdx : 0;
  const mainImgUrl = mediaUrl(images[safeIdx]?.url, 1600);
  const mapSrc = `https://maps.google.com/maps?q=${venue.lat},${venue.lng}&z=14&output=embed`;
  const quoteHref = `/get-quote?venue=${encodeURIComponent(venue.name)}&city=${encodeURIComponent(venue.city || '')}`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <Helmet>
        <title>{venue.name} · Palace Vows</title>
      </Helmet>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-gold">{venue.city}</p>
          <h1 className="font-playfair text-4xl text-maroon">{venue.name}</h1>
          {Number(venue.rating) > 0 && (
            <Link
              to="/#reviews"
              className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-blush/80 px-3 py-1 text-xs font-semibold text-wine transition hover:border-gold hover:bg-blush"
            >
              <Star size={13} className="fill-[#C9A24B] text-[#C9A24B]" />
              <span>{Number(venue.rating).toFixed(1)}</span>
              <span className="text-wine/50">·</span>
              <span className="text-maroon underline decoration-gold/70 underline-offset-2">Reviews</span>
            </Link>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link to={quoteHref} className="btn-gold">
            <Sparkles size={16} /> Request Price
          </Link>
          <button type="button" className="btn-outline" onClick={() => toggleCompare(venue._id)}>
            <GitCompare size={16} /> {hasCompare(venue._id) ? 'In Compare' : 'Compare'}
          </button>
          <button type="button" className="btn-outline" onClick={() => toggleVenue(venue._id)}>
            <Heart className={hasVenue(venue._id) ? 'fill-maroon' : ''} size={16} /> Wishlist
          </button>
        </div>
      </div>

      {/* GALLERY STAGE */}
      <div className="mt-6 space-y-3">
        <div
          className="relative h-72 overflow-hidden rounded-3xl bg-blush shadow-card sm:h-[420px] md:h-[480px]"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="block h-full w-full cursor-zoom-in text-left"
            aria-label="Open fullscreen photo gallery"
          >
            <img
              src={mainImgUrl}
              alt={`${venue.name} photo ${safeIdx + 1}`}
              onError={onImgError}
              className="h-full w-full object-cover"
            />
          </button>

          {photoCount > 1 && (
            <>
              <button
                type="button"
                onClick={prevPhoto}
                aria-label="Previous photo"
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/55 p-2.5 text-white backdrop-blur-sm transition hover:bg-wine"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                type="button"
                onClick={nextPhoto}
                aria-label="Next photo"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/55 p-2.5 text-white backdrop-blur-sm transition hover:bg-wine"
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}

          <div className="absolute bottom-3 left-3 rounded-full bg-black/60 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
            {safeIdx + 1} / {photoCount}
          </div>

          {photoCount > 1 && (
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3.5 py-1.5 text-xs font-semibold text-wine shadow-md transition hover:bg-gold"
            >
              <Images size={14} /> +{photoCount - 1} photos
            </button>
          )}
        </div>

        {photoCount > 1 && (
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {images.map((img, i) => (
              <button
                key={img._id || i}
                type="button"
                onClick={() => setActiveIdx(i)}
                aria-label={`View photo ${i + 1}`}
                className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition sm:h-20 sm:w-28 ${
                  safeIdx === i
                    ? 'border-gold ring-2 ring-gold/40'
                    : 'border-transparent opacity-75 hover:opacity-100'
                }`}
              >
                <LazyImage
                  src={img.url}
                  alt={`${venue.name} thumbnail ${i + 1}`}
                  width={300}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[110] flex flex-col items-center justify-between bg-black/95 p-4 backdrop-blur-sm sm:p-6"
          onClick={() => setLightboxOpen(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div
            className="flex w-full max-w-6xl items-center justify-between text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-sm font-medium">
              <span className="text-gold">{venue.name}</span>
              <span className="ml-3 rounded-full bg-white/15 px-2.5 py-0.5 text-xs">
                {safeIdx + 1} / {photoCount}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close lightbox"
              className="rounded-full bg-white/10 p-2 text-white transition hover:bg-white/25"
            >
              <X size={20} />
            </button>
          </div>

          <div
            className="relative flex w-full max-w-6xl flex-1 items-center justify-center py-3"
            onClick={(e) => e.stopPropagation()}
          >
            {photoCount > 1 && (
              <button
                type="button"
                onClick={prevPhoto}
                aria-label="Previous lightbox photo"
                className="absolute left-2 z-10 rounded-full bg-white/15 p-3 text-white transition hover:bg-gold hover:text-wine sm:left-4"
              >
                <ChevronLeft size={24} />
              </button>
            )}
            <img
              src={mainImgUrl}
              alt={`${venue.name} photo ${safeIdx + 1}`}
              onError={onImgError}
              className="max-h-[75vh] max-w-full rounded-xl object-contain"
            />
            {photoCount > 1 && (
              <button
                type="button"
                onClick={nextPhoto}
                aria-label="Next lightbox photo"
                className="absolute right-2 z-10 rounded-full bg-white/15 p-3 text-white transition hover:bg-gold hover:text-wine sm:right-4"
              >
                <ChevronRight size={24} />
              </button>
            )}
          </div>

          {photoCount > 1 && (
            <div
              className="flex max-w-full gap-2 overflow-x-auto pb-1"
              onClick={(e) => e.stopPropagation()}
            >
              {images.map((img, i) => (
                <button
                  key={img._id || i}
                  type="button"
                  onClick={() => setActiveIdx(i)}
                  className={`h-12 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                    safeIdx === i ? 'border-gold opacity-100' : 'border-transparent opacity-55 hover:opacity-90'
                  }`}
                >
                  <LazyImage src={img.url} alt="" width={200} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_340px]">
        <div className="space-y-8">
          <p className="leading-relaxed text-wine/80">{venue.description}</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="card p-4 text-sm">Capacity {venue.capacityMin}–{venue.capacityMax} guests</div>
            <div className="card p-4 text-sm">{venue.rooms} rooms</div>
            <Link to={quoteHref} className="btn-gold justify-center text-sm">
              <Sparkles size={15} /> Request Price
            </Link>
          </div>
          <div>
            <h2 className="font-playfair text-2xl text-maroon">Amenities</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {(venue.amenities || []).map((a) => (
                <span key={a} className="rounded-full bg-blush px-3 py-1 text-xs">
                  {a}
                </span>
              ))}
            </div>
          </div>
          <div>
            <h2 className="font-playfair text-2xl text-maroon">Map</h2>
            <iframe title="map" className="mt-3 h-72 w-full rounded-2xl border-0" src={mapSrc} loading="lazy" />
          </div>
          <div>
            <h2 className="font-playfair text-2xl text-maroon">FAQs</h2>
            <div className="mt-3 space-y-3">
              {(venue.faqs || []).map((f) => (
                <details key={f.question} className="card p-4">
                  <summary className="cursor-pointer font-medium">{f.question}</summary>
                  <p className="mt-2 text-sm text-wine/70">{f.answer}</p>
                </details>
              ))}
            </div>
          </div>
          {similar?.length > 0 && (
            <div>
              <h2 className="font-playfair text-2xl text-maroon">Similar venues</h2>
              <div className="mt-4 grid gap-6 sm:grid-cols-2">
                {similar.map((v) => (
                  <VenueCard key={v._id} venue={v} />
                ))}
              </div>
            </div>
          )}
        </div>
        <EnquiryForm kind="venue" targetId={venue._id} targetName={venue.name} />
      </div>
    </div>
  );
}
