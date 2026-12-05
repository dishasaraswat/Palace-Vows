import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import EmptyState from '../../components/EmptyState';
import Pagination from '../../components/Pagination';
import Spinner from '../../components/Spinner';

export default function UsersAdmin() {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const r = await api.get('/users/admin', {
        params: {
          q: q || undefined,
          page,
          limit: 10,
        },
      });
      setData(r.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [q, page]);

  useEffect(() => {
    load();
  }, [load]);

  const toggleBlock = async (user) => {
    setBusyId(user._id);
    try {
      const r = await api.patch(`/users/admin/${user._id}/block`);
      toast.success(r.data.blocked ? 'User blocked' : 'User unblocked');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update user');
    } finally {
      setBusyId('');
    }
  };

  return (
    <div>
      <h1 className="font-playfair text-3xl text-maroon">Users</h1>

      <input
        className="mt-4 max-w-sm"
        placeholder="Search by name or email"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setPage(1);
        }}
      />

      {error && (
        <div className="mt-4 flex items-center justify-between rounded-2xl border border-maroon/30 bg-white p-4 text-sm text-maroon">
          <span>{error}</span>
          <button type="button" className="btn-outline px-4 py-1.5 text-xs" onClick={load}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <Spinner />
      ) : data.items.length === 0 ? (
        <div className="mt-4">
          <EmptyState title="No users found" text="Registered users will appear here." />
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-2xl bg-white p-4 shadow-card">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-wine/70">
                <th className="py-2">Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Status</th>
                <th>Joined</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data.items.map((u) => (
                <tr key={u._id} className="border-t">
                  <td className="py-3 pr-3 font-medium text-maroon">{u.name}</td>
                  <td className="py-3 pr-3">{u.email}</td>
                  <td className="py-3 pr-3">{u.phone || '—'}</td>
                  <td className="py-3 pr-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        u.blocked ? 'bg-rose-100 text-maroon' : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {u.blocked ? 'Blocked' : 'Active'}
                    </span>
                  </td>
                  <td className="py-3 pr-3 text-xs text-wine/70">
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                  </td>
                  <td className="whitespace-nowrap py-3 text-right">
                    <button
                      type="button"
                      disabled={busyId === u._id}
                      className={`rounded-full px-4 py-1 text-xs font-medium transition disabled:opacity-50 ${
                        u.blocked
                          ? 'border border-gold text-maroon hover:bg-gold/20'
                          : 'bg-wine text-cream hover:bg-maroon'
                      }`}
                      onClick={() => toggleBlock(u)}
                    >
                      {busyId === u._id ? 'Updating…' : u.blocked ? 'Unblock' : 'Block'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={data.page} pages={data.pages} onPage={setPage} />
        </div>
      )}
    </div>
  );
}
