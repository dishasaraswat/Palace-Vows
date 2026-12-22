import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import VendorCard from '../components/VendorCard';
import Pagination from '../components/Pagination';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';

export default function Vendors({ category }) {
  const [cities, setCities] = useState([]);
  const [city, setCity] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], pages: 1, page: 1 });
  const [loading, setLoading] = useState(true);
  const title = category === 'photographer' ? 'Photographers' : 'Wedding favors';

  useEffect(() => {
    api.get('/cities').then((r) => setCities(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .get('/vendors', { params: { category, city, page, limit: 9 } })
      .then((r) => setData(r.data))
      .finally(() => setLoading(false));
  }, [category, city, page]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <Helmet>
        <title>{title} · Palace Vows</title>
      </Helmet>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-playfair text-4xl text-maroon">{title}</h1>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              to="/vendors/photographer"
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                category === 'photographer'
                  ? 'bg-maroon text-cream'
                  : 'border border-gold/50 bg-white text-wine hover:bg-blush'
              }`}
            >
              Photographers
            </Link>
            <Link
              to="/vendors/wedding-favor"
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                category === 'wedding-favor'
                  ? 'bg-maroon text-cream'
                  : 'border border-gold/50 bg-white text-wine hover:bg-blush'
              }`}
            >
              Wedding Favors
            </Link>
          </div>
        </div>
        <select
          className="max-w-xs"
          value={city}
          onChange={(e) => {
            setCity(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All cities</option>
          {cities.map((c) => (
            <option key={c._id}>{c.name}</option>
          ))}
        </select>
      </div>
      {loading && <Spinner />}
      {!loading && data.items.length === 0 && <EmptyState title="No vendors yet" />}
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {data.items.map((v) => (
          <VendorCard key={v._id} vendor={v} />
        ))}
      </div>
      <Pagination page={data.page} pages={data.pages} onPage={setPage} />
    </div>
  );
}
