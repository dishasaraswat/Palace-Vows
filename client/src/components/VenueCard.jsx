import { Link } from 'react-router-dom';
import { GitCompare, Heart, MapPin, Sparkles, Users } from 'lucide-react';
import LazyImage from './LazyImage';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';

export default function VenueCard({ venue }) {
  const { hasVenue, toggleVenue } = useWishlist();
  const { has, toggle } = useCompare();
  const loved = hasVenue(venue._id);
  const quoteHref = `/get-quote?venue=${encodeURIComponent(venue.name)}&city=${encodeURIComponent(venue.city || '')}`;

  return (
    <article className="card group transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl">
      <div className="relative h-56 overflow-hidden">
        <LazyImage
          src={venue.images?.[0]?.url}
          alt={venue.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/50 to-transparent" />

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
          className="absolute right-3 top-3 rounded-full bg-white/90 p-2 shadow-sm transition hover:scale-110"
          aria-label="Wishlist"
        >
          <Heart size={16} className={loved ? 'fill-maroon text-maroon' : 'text-maroon'} />
        </button>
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
