import { Link } from 'react-router-dom';
import { Heart, MapPin } from 'lucide-react';
import LazyImage from './LazyImage';
import { useWishlist } from '../context/WishlistContext';

export default function VendorCard({ vendor }) {
  const { hasVendor, toggleVendor } = useWishlist();
  const loved = hasVendor(vendor._id);
  return (
    <article className="card group">
      <div className="relative h-48 overflow-hidden">
        <LazyImage
          src={vendor.images?.[0]?.url}
          alt={vendor.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <button
          type="button"
          onClick={() => toggleVendor(vendor._id)}
          className="absolute right-3 top-3 rounded-full bg-white/90 p-2"
        >
          <Heart size={16} className={loved ? 'fill-maroon text-maroon' : 'text-maroon'} />
        </button>
      </div>
      <div className="p-4">
        <p className="text-xs uppercase tracking-widest text-gold">
          {vendor.category === 'photographer' ? 'Photographer' : 'Wedding favor'}
        </p>
        <Link to={`/vendors/${vendor.slug}`} className="font-playfair text-xl text-maroon">
          {vendor.name}
        </Link>
        <p className="mt-1 flex items-center gap-1 text-sm text-wine/70">
          <MapPin size={14} /> {vendor.city}
        </p>
        <p className="mt-2 text-maroon">From ₹{Number(vendor.startingPrice).toLocaleString('en-IN')}</p>
      </div>
    </article>
  );
}
