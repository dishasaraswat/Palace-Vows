import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import { mediaUrl } from '../api/axios';

export function optimizeCloudinaryUrl(url, transforms = 'w_1920,q_auto,f_auto') {
  if (!url || typeof url !== 'string') return '';
  if (!url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) {
    return url;
  }
  const [prefix, rest] = url.split('/image/upload/');
  if (!rest) return url;
  if (/^(w_|q_|f_|c_)/.test(rest)) return url;
  return `${prefix}/image/upload/${transforms}/${rest}`;
}

export default function HeroSlider({ slides = [], children }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [failed, setFailed] = useState({});
  const touchStartX = useRef(null);

  const count = slides.length;

  useEffect(() => {
    if (index >= count && count > 0) {
      setIndex(0);
    }
  }, [count, index]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  const next = useCallback(() => {
    if (count <= 1) return;
    setIndex((prev) => (prev + 1) % count);
  }, [count]);

  const prev = useCallback(() => {
    if (count <= 1) return;
    setIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (count <= 1 || paused || reducedMotion) return undefined;
    const timer = window.setInterval(next, 5000);
    return () => window.clearInterval(timer);
  }, [count, paused, reducedMotion, next]);

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      next();
    }
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartX.current;
    const dx = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 45) {
      if (dx < 0) next();
      else prev();
    }
  };

  const currentSlide = count > 0 ? slides[index] : null;
  const captionText = currentSlide
    ? currentSlide.caption || [currentSlide.title, currentSlide.city].filter(Boolean).join(' · ')
    : '';

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured Rajasthan wedding venues"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative flex min-h-[70vh] items-center justify-center overflow-hidden bg-[#2B0813] text-cream outline-none sm:min-h-[88vh]"
    >
      {/* Background slides */}
      <div className="absolute inset-0 bg-[#2B0813]">
        {slides.map((slide, i) => {
          const isActive = i === index;
          const src = optimizeCloudinaryUrl(mediaUrl(slide.imageUrl));
          const isFailed = !!failed[i] || !src;
          return (
            <div
              key={`${slide.slug || slide.title || i}-${i}`}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out motion-reduce:transition-none ${
                isActive ? 'z-[1] opacity-100' : 'z-0 opacity-0'
              }`}
            >
              {!isFailed && (
                <img
                  src={src}
                  alt={slide.title ? `${slide.title} in ${slide.city || 'Rajasthan'}` : 'Rajasthan royal palace'}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  fetchpriority={i === 0 ? 'high' : 'auto'}
                  onError={() => setFailed((prevMap) => ({ ...prevMap, [i]: true }))}
                  className={`h-full w-full object-cover transition-transform duration-[6000ms] ease-out motion-reduce:transform-none motion-reduce:transition-none ${
                    isActive && !reducedMotion ? 'scale-105' : 'scale-100'
                  }`}
                />
              )}
            </div>
          );
        })}

        {/* Dark maroon gradient overlay */}
        <div className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-b from-black/65 via-wine/55 to-wine/95" />
      </div>

      {/* Fixed foreground headline, subline & CTAs */}
      <div className="relative z-10 mx-auto max-w-5xl px-4 pb-28 pt-28 text-center sm:pb-32 sm:pt-32">
        {children}
      </div>

      {/* Left / Right Arrows */}
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            aria-label="Previous hero slide"
            className="absolute left-3 top-1/2 z-20 hidden -translate-y-1/2 rounded-full border border-gold/40 bg-wine/55 p-2.5 text-cream backdrop-blur-sm transition hover:bg-maroon hover:text-gold sm:inline-flex md:left-6"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next hero slide"
            className="absolute right-3 top-1/2 z-20 hidden -translate-y-1/2 rounded-full border border-gold/40 bg-wine/55 p-2.5 text-cream backdrop-blur-sm transition hover:bg-maroon hover:text-gold sm:inline-flex md:right-6"
          >
            <ChevronRight size={20} />
          </button>
        </>
      )}

      {/* Bottom Caption (left) & Dots (right) positioned above the overlapping search bar */}
      {count > 0 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-16 z-20 mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 sm:bottom-16 sm:px-6">
          <div className="pointer-events-auto min-w-0 flex-1">
            {captionText &&
              (currentSlide?.slug ? (
                <Link
                  to={`/venues/${currentSlide.slug}`}
                  className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-gold/30 bg-black/45 px-3.5 py-1.5 text-xs font-medium text-cream backdrop-blur-sm transition hover:border-gold hover:bg-wine/80 hover:text-gold"
                >
                  <MapPin size={13} className="shrink-0 text-gold" />
                  <span className="truncate">{captionText}</span>
                </Link>
              ) : (
                <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-gold/30 bg-black/45 px-3.5 py-1.5 text-xs font-medium text-cream backdrop-blur-sm">
                  <MapPin size={13} className="shrink-0 text-gold" />
                  <span className="truncate">{captionText}</span>
                </span>
              ))}
          </div>

          {count > 1 && (
            <div
              className="pointer-events-auto flex shrink-0 items-center gap-2"
              role="tablist"
              aria-label="Hero slide selector"
            >
              {slides.map((sl, i) => (
                <button
                  key={i}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Slide ${i + 1}: ${sl.title || 'Venue'}`}
                  onClick={() => setIndex(i)}
                  className={`h-2.5 rounded-full transition-all duration-300 ${
                    i === index ? 'w-7 bg-gold' : 'w-2.5 bg-cream/50 hover:bg-cream/85'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
