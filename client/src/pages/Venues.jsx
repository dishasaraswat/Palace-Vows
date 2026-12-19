import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import VenueCard from '../components/VenueCard';
import Pagination from '../components/Pagination';
import EmptyState from '../components/EmptyState';
import { CardSkeleton } from '../components/SkeletonCard';

const AMENITIES = ['Banquet lawn', 'Indoor hall', 'Poolside venue', 'In-house catering', 'Parking', 'Guest rooms'];

export default function Venues({ presetType }) {
  const location = useLocation();
  const typeFromPath =
    presetType ||
    (location.pathname.endsWith('/hotel')
      ? 'hotel'
      : location.pathname.endsWith('/royal-heritage') || location.pathname.endsWith('/fort-heritage-resort')
        ? 'fort-heritage-resort'
        : '');
  const [params, setParams] = useSearchParams();
  const [cities, setCities] = useState([]);
  const [data, setData] = useState({ items: [], page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    city: params.get('city') || '',
    type: typeFromPath || params.get('type') || '',
    minPrice: params.get('minPrice') || '',
    maxPrice: params.get('maxPrice') || params.get('budget') || '',
    minCapacity: params.get('minCapacity') || '',
    rating: params.get('rating') || '',
    amenities: params.get('amenities') || '',
    sort: params.get('sort') || 'newest',
    q: params.get('q') || '',
    page: Number(params.get('page') || 1),
  });

  useEffect(() => {
    api.get('/cities').then((r) => setCities(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    setError('');
    const query = { ...filters, limit: 9 };
    if (typeFromPath) query.type = typeFromPath;
    api
      .get('/venues', { params: query })
      .then((r) => setData(r.data))
      .catch(() => setError('Could not load venues'))
      .finally(() => setLoading(false));
  }, [filters, typeFromPath]);

  const set = (k, v) => setFilters((f) => ({ ...f, [k]: v, page: k === 'page' ? v : 1 }));

  const title =
    typeFromPath === 'hotel' ? 'Hotels' : typeFromPath === 'fort-heritage-resort' ? 'Royal Heritage' : 'Wedding venues';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <Helmet>
        <title>{title} · Palace Vows</title>
      </Helmet>
      <h1 className="font-playfair text-4xl text-maroon">{title}</h1>
      <div className="mt-8 grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="space-y-3 rounded-2xl bg-white p-4 shadow-card">
          <input placeholder="Search name" value={filters.q} onChange={(e) => set('q', e.target.value)} />
          <select value={filters.city} onChange={(e) => set('city', e.target.value)}>
            <option value="">All cities</option>
            {cities.map((c) => (
              <option key={c._id}>{c.name}</option>
            ))}
          </select>
          {!typeFromPath && (
            <select value={filters.type} onChange={(e) => set('type', e.target.value)}>
              <option value="">All types</option>
              <option value="hotel">Hotel</option>
              <option value="fort-heritage-resort">Royal Heritage</option>
            </select>
          )}
          <input type="number" placeholder="Min price" value={filters.minPrice} onChange={(e) => set('minPrice', e.target.value)} />
          <input type="number" placeholder="Max price" value={filters.maxPrice} onChange={(e) => set('maxPrice', e.target.value)} />
          <input type="number" placeholder="Min guests" value={filters.minCapacity} onChange={(e) => set('minCapacity', e.target.value)} />
          <select value={filters.rating} onChange={(e) => set('rating', e.target.value)}>
            <option value="">Any rating</option>
            <option value="4">4+</option>
            <option value="4.5">4.5+</option>
          </select>
          <select value={filters.amenities} onChange={(e) => set('amenities', e.target.value)}>
            <option value="">Amenities</option>
            {AMENITIES.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
          <select value={filters.sort} onChange={(e) => set('sort', e.target.value)}>
            <option value="newest">Newest</option>
            <option value="popular">Popular</option>
            <option value="price-asc">Price low</option>
            <option value="price-desc">Price high</option>
          </select>
        </aside>
        <div>
          {loading && (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
              <CardSkeleton />
            </div>
          )}
          {error && <EmptyState title={error} />}
          {!loading && !error && data.items.length === 0 && <EmptyState title="No venues match" text="Try another city or budget." />}
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {data.items.map((v) => (
              <VenueCard key={v._id} venue={v} />
            ))}
          </div>
          <Pagination page={data.page} pages={data.pages} onPage={(p) => set('page', p)} />
        </div>
      </div>
    </div>
  );
}
