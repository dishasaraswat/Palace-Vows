import { Link } from 'react-router-dom';
import { GitCompare, Heart, MapPin, Users } from 'lucide-react';
import LazyImage from './LazyImage';
import { useWishlist } from '../context/WishlistContext';
import { useCompare } from '../context/CompareContext';

export default function VenueCard({ venue }) {
  const { hasVenue, toggleVenue } = useWishlist();
  const { has, toggle } = useCompare();
  const loved = hasVenue(venue._id);
  return (
    <article className="card group">
      <div className="relative h-52 overflow-hidden">
        <LazyImage
          src={venue.images?.[0]?.url}
          alt={venue.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <button
          type="button"
          onClick={() => toggleVenue(venue._id)}
          className="absolute right-3 top-3 rounded-full bg-white/90 p-2"
          aria-label="Wishlist"
        >
          <Heart size={16} className={loved ? 'fill-maroon text-maroon' : 'text-maroon'} />
        </button>
      </div>
      <div className="space-y-2 p-4">
        <p className="text-xs uppercase tracking-widest text-gold">
          {venue.type === 'hotel' ? 'Hotel' : 'Fort / Heritage / Resort'}
        </p>
        <Link to={`/venues/${venue.slug}`} className="font-playfair text-xl text-maroon hover:underline">
          {venue.name}
        </Link>
        <p className="flex items-center gap-1 text-sm text-wine/70">
          <MapPin size={14} /> {venue.city}
        </p>
        <p className="flex items-center gap-1 text-sm">
          <Users size={14} /> {venue.capacityMin}–{venue.capacityMax} guests
        </p>
        <p className="font-medium text-maroon">From ₹{Number(venue.priceStarting).toLocaleString('en-IN')}</p>
        <div className="flex gap-2 pt-2">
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
