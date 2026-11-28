import { Helmet } from 'react-helmet-async';
import { useWishlist } from '../context/WishlistContext';
import VenueCard from '../components/VenueCard';
import VendorCard from '../components/VendorCard';
import EmptyState from '../components/EmptyState';

export default function Wishlist() {
  const { venues, vendors } = useWishlist();
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <Helmet>
        <title>Wishlist · Colors Events</title>
      </Helmet>
      <h1 className="font-playfair text-4xl text-maroon">Wishlist</h1>
      <h2 className="mt-8 font-playfair text-2xl">Venues</h2>
      {venues.length === 0 && <EmptyState title="No saved venues" />}
      <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {venues.map((v) => (
          <VenueCard key={v._id} venue={v} />
        ))}
      </div>
      <h2 className="mt-12 font-playfair text-2xl">Vendors</h2>
      {vendors.length === 0 && <EmptyState title="No saved vendors" />}
      <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {vendors.map((v) => (
          <VendorCard key={v._id} vendor={v} />
        ))}
      </div>
    </div>
  );
}
