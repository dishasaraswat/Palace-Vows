import { Link } from 'react-router-dom';
import { Heart, MapPin, Sparkles } from 'lucide-react';
import LazyImage from './LazyImage';
import { useWishlist } from '../context/WishlistContext';

export default function VendorCard({ vendor }) {
  const { hasVendor, toggleVendor } = useWishlist();
  const loved = hasVendor(vendor._id);
  return (
    <article className="card group transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl">
      <div className="relative h-52 overflow-hidden">
        <LazyImage
          src={vendor.images?.[0]?.url}
          alt={vendor.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {vendor.featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-gold px-2.5 py-1 text-[11px] font-semibold text-wine shadow-sm">
              <Sparkles size={11} /> Featured
            </span>
          )}
          <span className="rounded-full bg-wine/90 px-2.5 py-1 text-[11px] font-medium text-cream backdrop-blur-sm">
            {vendor.category === 'photographer' ? 'Photographer' : 'Wedding Favor'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => toggleVendor(vendor._id)}
          className="absolute right-3 top-3 rounded-full bg-white/90 p-2 shadow-sm transition hover:scale-110"
          aria-label="Wishlist vendor"
        >
          <Heart size={16} className={loved ? 'fill-maroon text-maroon' : 'text-maroon'} />
        </button>
      </div>
      <div className="space-y-2 p-5">
        <Link to={`/vendors/${vendor.slug}`} className="block truncate font-playfair text-xl font-semibold text-maroon hover:underline">
          {vendor.name}
        </Link>
        <p className="flex items-center gap-1 text-sm text-wine/70">
          <MapPin size={14} className="text-gold" /> {vendor.city}
        </p>
        <p className="border-t border-blush pt-2 font-semibold text-maroon">
          From ₹{Number(vendor.startingPrice || 0).toLocaleString('en-IN')}
        </p>
      </div>
    </article>
  );
}
