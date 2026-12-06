import { useCallback, useEffect, useState } from 'react';
import api from '../../api/axios';
import Spinner from '../../components/Spinner';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const r = await api.get('/admin/dashboard');
      setData(r.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (error) {
    return (
      <div className="flex items-center justify-between rounded-2xl border border-maroon/30 bg-white p-4 text-sm text-maroon">
        <span>{error}</span>
        <button type="button" className="btn-outline px-4 py-1.5 text-xs" onClick={load}>
          Retry
        </button>
      </div>
    );
  }
  if (!data) return <Spinner />;

  const cards = Object.entries(data.counts || {});
  return (
    <div>
      <h1 className="font-playfair text-3xl text-maroon">Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-white p-6 shadow-card">
            <p className="text-xs uppercase tracking-widest text-gold">{k}</p>
            <p className="mt-2 font-playfair text-3xl text-maroon">{v}</p>
          </div>
        ))}
      </div>
      <h2 className="mt-10 font-playfair text-2xl text-maroon">Recent enquiries</h2>
      <div className="mt-4 overflow-x-auto rounded-2xl bg-white p-4 shadow-card">
        {!(data.recentEnquiries || []).length ? (
          <p className="py-4 text-sm text-wine/70">No recent enquiries.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-wine/70">
                <th className="py-2">Name</th>
                <th>For</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {(data.recentEnquiries || []).map((e) => (
                <tr key={e._id} className="border-t">
                  <td className="py-2">{e.name}</td>
                  <td>{e.targetName || '—'}</td>
                  <td className="capitalize">{e.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
