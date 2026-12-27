import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import api from '../api/axios';
import EmptyState from '../components/EmptyState';
import Spinner from '../components/Spinner';
import VenueCard from '../components/VenueCard';
import { useWishlist } from '../context/WishlistContext';

export default function Wishlist() {
  const { venueIds, pruneMissing } = useWishlist();
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    if (!venueIds.length) {
      setVenues([]);
      setLoading(false);
      return () => {
        active = false;
      };
    }

    api
      .get('/venues', { params: { ids: venueIds.join(','), limit: 50 } })
      .then((vRes) => {
        if (!active) return;
        const vItems = Array.isArray(vRes.data?.items) ? vRes.data.items : [];
        setVenues(vItems);
        if (venueIds.length && vItems.length < venueIds.length) {
          pruneMissing(vItems.map((x) => x._id));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [venueIds, pruneMissing]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <Helmet>
        <title>Saved Venues · Palace Vows</title>
      </Helmet>
      <h1 className="font-playfair text-4xl text-maroon">Saved Venues</h1>
      <p className="mt-1 text-sm text-wine/70">Your shortlisted Rajasthan venues saved locally in this browser.</p>

      {loading ? (
        <Spinner />
      ) : venues.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="No saved venues" text="Tap the heart icon on any venue to save it here." />
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {venues.map((v) => (
            <VenueCard key={v._id} venue={v} />
          ))}
        </div>
      )}
    </div>
  );
}
