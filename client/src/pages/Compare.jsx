import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Star, Trash2 } from 'lucide-react';
import api from '../api/axios';
import EmptyState from '../components/EmptyState';
import LazyImage from '../components/LazyImage';
import Spinner from '../components/Spinner';
import { useCompare } from '../context/CompareContext';

export default function Compare() {
  const { ids, remove, pruneMissing, clear } = useCompare();
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!ids.length) {
      setVenues([]);
      setLoading(false);
      setError('');
      return;
    }
    let active = true;
    setLoading(true);
    setError('');
    api
      .get('/venues', { params: { ids: ids.join(','), limit: 50 } })
      .then((r) => {
        if (!active) return;
        const fetched = Array.isArray(r.data?.items) ? r.data.items : [];
        const byId = new Map(fetched.map((v) => [v._id, v]));
        const ordered = ids.map((id) => byId.get(id)).filter(Boolean);
        setVenues(ordered);
        if (ordered.length < ids.length) {
          pruneMissing(ordered.map((v) => v._id));
          toast('Removed unavailable venues from shortlist');
        }
      })
      .catch(() => {
        if (active) setError('Could not load compared venues.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [ids, pruneMissing]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <Helmet>
        <title>Compare Shortlist · Palace Vows</title>
      </Helmet>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-playfair text-4xl text-maroon">Compare shortlist</h1>
          <p className="mt-1 text-sm text-wine/70">
            Compare up to 3 Rajasthan venues side by side across capacity, rooms, pricing, and amenities.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/venues" className="btn-outline text-xs">
            Browse Venues
          </Link>
          {ids.length > 0 && (
            <button type="button" className="btn-outline text-xs" onClick={clear}>
              Clear All
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-6 rounded-2xl border border-maroon/30 bg-white p-4 text-sm text-maroon">
          {error}
        </div>
      )}

      {loading ? (
        <Spinner />
      ) : venues.length === 0 ? (
        <div className="mt-8 space-y-4">
          <EmptyState
            title="No venues to compare"
            text="Click Compare on up to three venue cards or venue detail pages to stack them side by side."
          />
          <div className="text-center">
            <Link to="/venues" className="btn-primary">
              Browse All Venues
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
          {venues.length === 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/40 bg-blush px-5 py-3 text-sm text-maroon">
              <span>You have 1 venue selected. Add 1 or 2 more venues to compare side by side.</span>
              <Link to="/venues" className="font-semibold underline">
                Add more venues →
              </Link>
            </div>
          )}

          <div className="overflow-x-auto rounded-3xl bg-white shadow-card">
            <table className="w-full min-w-[540px] text-left text-sm">
              <thead>
                <tr className="border-b border-blush align-top">
                  <th className="w-44 bg-blush/40 p-4 font-playfair text-base text-maroon">Venue</th>
                  {venues.map((v) => (
                    <th key={v._id} className="min-w-[220px] p-4 font-normal">
                      <div className="relative overflow-hidden rounded-xl">
                        <LazyImage
                          src={v.images?.[0]?.url}
                          alt={v.name}
                          className="h-36 w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => remove(v._id)}
                          aria-label={`Remove ${v.name}`}
                          className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-maroon shadow hover:bg-maroon hover:text-cream"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <Link
                        to={`/venues/${v.slug}`}
                        className="mt-3 block font-playfair text-xl font-semibold text-maroon hover:underline"
                      >
                        {v.name}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-blush">
                <tr>
                  <td className="bg-blush/40 p-4 font-medium text-wine/80">City</td>
                  {venues.map((v) => (
                    <td key={v._id} className="p-4 font-medium text-maroon">
                      {v.city}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="bg-blush/40 p-4 font-medium text-wine/80">Style</td>
                  {venues.map((v) => (
                    <td key={v._id} className="p-4">
                      {v.type === 'fort-heritage-resort' ? 'Royal Heritage' : 'Hotel'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="bg-blush/40 p-4 font-medium text-wine/80">Starting Price</td>
                  {venues.map((v) => (
                    <td key={v._id} className="p-4 font-semibold text-maroon">
                      ₹{Number(v.priceStarting || 0).toLocaleString('en-IN')}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="bg-blush/40 p-4 font-medium text-wine/80">Price / Plate</td>
                  {venues.map((v) => (
                    <td key={v._id} className="p-4">
                      ₹{Number(v.pricePerPlate || 0).toLocaleString('en-IN')}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="bg-blush/40 p-4 font-medium text-wine/80">Capacity</td>
                  {venues.map((v) => (
                    <td key={v._id} className="p-4">
                      {v.capacityMin}–{v.capacityMax} guests
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="bg-blush/40 p-4 font-medium text-wine/80">Rooms</td>
                  {venues.map((v) => (
                    <td key={v._id} className="p-4">
                      {v.rooms} rooms
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="bg-blush/40 p-4 font-medium text-wine/80">Rating</td>
                  {venues.map((v) => (
                    <td key={v._id} className="p-4">
                      <span className="inline-flex items-center gap-1 font-medium text-maroon">
                        <Star size={14} className="fill-gold text-gold" /> {v.rating ?? '4.5'}
                      </span>
                    </td>
                  ))}
                </tr>
                <tr className="align-top">
                  <td className="bg-blush/40 p-4 font-medium text-wine/80">Amenities</td>
                  {venues.map((v) => (
                    <td key={v._id} className="p-4">
                      <div className="flex flex-wrap gap-1.5">
                        {(v.amenities || []).length > 0 ? (
                          v.amenities.map((a) => (
                            <span
                              key={a}
                              className="rounded-full bg-blush px-2.5 py-0.5 text-[11px] text-wine"
                            >
                              {a}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-wine/60">—</span>
                        )}
                      </div>
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="bg-blush/40 p-4 font-medium text-wine/80">Actions</td>
                  {venues.map((v) => (
                    <td key={v._id} className="p-4">
                      <div className="flex flex-wrap gap-2">
                        <Link
                          to={`/get-quote?venue=${encodeURIComponent(v.name)}&city=${encodeURIComponent(
                            v.city || ''
                          )}`}
                          className="btn-primary bg-gold px-4 py-1.5 text-xs font-semibold text-wine hover:bg-maroon hover:text-cream"
                        >
                          Get Quote
                        </Link>
                        <Link to={`/venues/${v.slug}`} className="btn-outline px-4 py-1.5 text-xs">
                          Open
                        </Link>
                      </div>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
