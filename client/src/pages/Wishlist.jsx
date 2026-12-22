import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import api from '../api/axios';
import EmptyState from '../components/EmptyState';
import Spinner from '../components/Spinner';
import VendorCard from '../components/VendorCard';
import VenueCard from '../components/VenueCard';
import { useWishlist } from '../context/WishlistContext';

export default function Wishlist() {
  const { venueIds, vendorIds, pruneMissing } = useWishlist();
  const [venues, setVenues] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      venueIds.length
        ? api.get('/venues', { params: { ids: venueIds.join(','), limit: 50 } })
        : Promise.resolve({ data: { items: [] } }),
      vendorIds.length
        ? api.get('/vendors', { params: { ids: vendorIds.join(','), limit: 50 } })
        : Promise.resolve({ data: { items: [] } }),
    ])
      .then(([vRes, dRes]) => {
        if (!active) return;
        const vItems = Array.isArray(vRes.data?.items) ? vRes.data.items : [];
        const dItems = Array.isArray(dRes.data?.items) ? dRes.data.items : [];
        setVenues(vItems);
        setVendors(dItems);
        if (venueIds.length && vItems.length < venueIds.length) {
          pruneMissing('venue', vItems.map((x) => x._id));
        }
        if (vendorIds.length && dItems.length < vendorIds.length) {
          pruneMissing('vendor', dItems.map((x) => x._id));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [venueIds, vendorIds, pruneMissing]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <Helmet>
        <title>Wishlist · Palace Vows</title>
      </Helmet>
      <h1 className="font-playfair text-4xl text-maroon">Wishlist</h1>
      <p className="mt-1 text-sm text-wine/70">Saved locally in your browser — no login required.</p>

      {loading ? (
        <Spinner />
      ) : (
        <>
          <h2 className="mt-8 font-playfair text-2xl text-maroon">Venues</h2>
          {venues.length === 0 && (
            <div className="mt-3">
              <EmptyState title="No saved venues" text="Tap the heart icon on any venue to save it here." />
            </div>
          )}
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {venues.map((v) => (
              <VenueCard key={v._id} venue={v} />
            ))}
          </div>

          <h2 className="mt-12 font-playfair text-2xl text-maroon">Vendors</h2>
          {vendors.length === 0 && (
            <div className="mt-3">
              <EmptyState title="No saved vendors" text="Tap the heart icon on any photographer or favour studio." />
            </div>
          )}
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {vendors.map((v) => (
              <VendorCard key={v._id} vendor={v} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
