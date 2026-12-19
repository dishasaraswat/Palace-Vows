import { Link } from 'react-router-dom';
import { GitCompare, Heart, MapPin, Sparkles, Users } from 'lucide-react';
import LazyImage from './LazyImage';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';

export default function VenueCard({ venue }) {
  const { hasVenue, toggleVenue } = useWishlist();
  const { has, toggle } = useCompare();
  const loved = hasVenue(venue._id);
  const isHeritage = venue.type === 'fort-heritage-resort';

  return (
    <article className="card group transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl">
      <div className="relative h-56 overflow-hidden">
        <LazyImage
          src={venue.images?.[0]?.url}
          alt={venue.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/50 to-transparent" />

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {venue.featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-gold px-2.5 py-1 text-[11px] font-semibold text-wine shadow-sm">
              <Sparkles size={11} /> Featured
            </span>
          )}
          <span className="rounded-full bg-wine/90 px-2.5 py-1 text-[11px] font-medium text-cream backdrop-blur-sm">
            {isHeritage ? 'Royal Heritage' : 'Hotel'}
          </span>
        </div>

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

        <div className="flex items-baseline justify-between border-t border-blush pt-2.5">
          <p className="font-semibold text-maroon">
            From ₹{Number(venue.priceStarting || 0).toLocaleString('en-IN')}
          </p>
          {venue.pricePerPlate > 0 && (
            <span className="text-xs text-wine/65">
              ₹{Number(venue.pricePerPlate).toLocaleString('en-IN')}/plate
            </span>
          )}
        </div>

        <div className="flex gap-2 pt-1">
          <Link to={`/venues/${venue.slug}`} className="btn-primary flex-1 text-center text-xs">
            View
          </Link>
          <button
            type="button"
            onClick={() => toggle(venue._id)}
            className={`btn-outline flex-1 text-xs ${has(venue._id) ? 'bg-gold/30' : ''}`}
          >
            <GitCompare size={14} /> Compare
          </button>
        </div>
      </div>
    </article>
  );
}
