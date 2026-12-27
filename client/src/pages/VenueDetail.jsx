import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';
import { GitCompare, Heart, Sparkles, Star, X } from 'lucide-react';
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
  const [light, setLight] = useState(null);

  useEffect(() => {
    setPayload(null);
    api
      .get(`/venues/slug/${slug}`)
      .then((r) => setPayload(r.data))
      .catch(() => setError('Venue not found'));
  }, [slug]);

  if (error) {
    return (
      <div className="p-10">
        <EmptyState title={error} />
      </div>
    );
  }
  if (!payload) return <Spinner />;

  const { venue, similar } = payload;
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

      <div className="mt-6 grid gap-3 md:grid-cols-3">
        {(venue.images || []).map((img, i) => (
          <button
            key={img._id || i}
            type="button"
            onClick={() => setLight(mediaUrl(img.url))}
            className="overflow-hidden rounded-2xl"
          >
            <LazyImage src={img.url} alt={venue.name} className="h-56 w-full object-cover" />
          </button>
        ))}
      </div>

      {light && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 p-6"
          onClick={() => setLight(null)}
        >
          <button type="button" className="absolute right-6 top-6 text-white" onClick={() => setLight(null)}>
            <X />
          </button>
          <img src={light} alt="" onError={onImgError} className="max-h-[90vh] max-w-full rounded-xl" />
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
