import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useCompare } from '../context/CompareContext';
import LazyImage from '../components/LazyImage';
import EmptyState from '../components/EmptyState';
import Spinner from '../components/Spinner';

export default function Compare() {
  const { ids, toggle, clear } = useCompare();
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!ids.length) {
      setVenues([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    api
      .get('/venues', { params: { limit: 50 } })
      .then((r) => setVenues((r.data.items || []).filter((v) => ids.includes(v._id))))
      .finally(() => setLoading(false));
  }, [ids]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <Helmet>
        <title>Compare · Palace Vows</title>
      </Helmet>
      <div className="flex items-center justify-between">
        <h1 className="font-playfair text-4xl text-maroon">Compare shortlist</h1>
        {ids.length > 0 && (
          <button className="btn-outline" onClick={clear}>
            Clear
          </button>
        )}
      </div>
      {loading && <Spinner />}
      {!loading && venues.length === 0 && (
        <EmptyState title="No venues to compare" text="Add up to three from the listing pages." />
      )}
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {venues.map((v) => (
          <div key={v._id} className="card p-4">
            <LazyImage src={v.images?.[0]?.url} alt="" className="h-40 w-full rounded-xl object-cover" />
            <h2 className="mt-3 font-playfair text-xl text-maroon">{v.name}</h2>
            <ul className="mt-3 space-y-1 text-sm">
              <li>City: {v.city}</li>
              <li>Type: {v.type === 'fort-heritage-resort' ? 'Royal Heritage' : 'Hotel'}</li>
              <li>Starting: ₹{Number(v.priceStarting).toLocaleString('en-IN')}</li>
              <li>Per plate: ₹{Number(v.pricePerPlate).toLocaleString('en-IN')}</li>
              <li>Capacity: {v.capacityMin}–{v.capacityMax}</li>
              <li>Rooms: {v.rooms}</li>
              <li>Rating: {v.rating}</li>
            </ul>
            <div className="mt-4 flex gap-2">
              <Link className="btn-primary flex-1 text-center text-xs" to={`/venues/${v.slug}`}>
                Open
              </Link>
              <button className="btn-outline flex-1 text-xs" onClick={() => toggle(v._id)}>
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
