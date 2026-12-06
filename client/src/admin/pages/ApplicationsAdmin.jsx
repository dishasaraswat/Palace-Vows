import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { mediaUrl, onImgError } from '../../api/axios';
import EmptyState from '../../components/EmptyState';
import Pagination from '../../components/Pagination';
import Spinner from '../../components/Spinner';

const statusBadge = {
  pending: 'bg-gold/20 text-wine',
  approved: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-rose-100 text-maroon',
};

export default function ApplicationsAdmin() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [busyId, setBusyId] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const r = await api.get('/applications/admin', {
        params: {
          q: q || undefined,
          status: status || undefined,
          page,
          limit: 10,
        },
      });
      setData(r.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load applications');
    } finally {
      setLoading(false);
    }
  }, [q, status, page]);

  useEffect(() => {
    load();
  }, [load]);

  const handleAction = async (id, action) => {
    setBusyId(id);
    try {
      const res = await api.post(`/applications/admin/${id}/${action}`);
      if (action === 'approve') {
        toast.success('Application approved and vendor created');
      } else {
        toast.success('Application rejected');
      }
      if (selected?._id === id) {
        const updated = res.data?.application || res.data;
        setSelected(updated);
      }
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || `Could not ${action} application`);
    } finally {
      setBusyId('');
    }
  };

  return (
    <div>
      <h1 className="font-playfair text-3xl text-maroon">Vendor Applications</h1>

      <div className="mt-4 flex flex-wrap gap-3">
        <input
          className="max-w-sm"
          placeholder="Search business or email"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
        />
        <select
          className="max-w-xs"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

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
          <EmptyState title="No applications found" text="New partner applications will appear here." />
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-2xl bg-white p-4 shadow-card">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-wine/70">
                <th className="py-2">Business</th>
                <th>Category</th>
                <th>Owner</th>
                <th>City</th>
                <th>Status</th>
                <th>Submitted</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data.items.map((app) => (
                <tr key={app._id} className="border-t">
                  <td className="py-3 pr-3">
                    <p className="font-medium text-maroon">{app.businessName}</p>
                    <p className="text-xs text-wine/60">{app.email}</p>
                  </td>
                  <td className="py-3 pr-3 capitalize">{app.category?.replace('-', ' ')}</td>
                  <td className="py-3 pr-3">{app.owner}</td>
                  <td className="py-3 pr-3">{app.city}</td>
                  <td className="py-3 pr-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                        statusBadge[app.status] || 'bg-blush text-wine'
                      }`}
                    >
                      {app.status}
                    </span>
                  </td>
                  <td className="py-3 pr-3 text-xs text-wine/70">
                    {app.createdAt ? new Date(app.createdAt).toLocaleDateString() : '—'}
                  </td>
                  <td className="space-x-3 whitespace-nowrap py-3">
                    <button
                      type="button"
                      className="text-maroon hover:underline"
                      onClick={() => setSelected(app)}
                    >
                      View
                    </button>
                    {app.status === 'pending' && (
                      <>
                        <button
                          type="button"
                          disabled={busyId === app._id}
                          className="text-emerald-700 hover:underline disabled:opacity-50"
                          onClick={() => handleAction(app._id, 'approve')}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={busyId === app._id}
                          className="text-wine hover:underline disabled:opacity-50"
                          onClick={() => handleAction(app._id, 'reject')}
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={data.page} pages={data.pages} onPage={setPage} />
        </div>
      )}

      {selected && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-card">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-playfair text-2xl text-maroon">{selected.businessName}</h2>
                <span
                  className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                    statusBadge[selected.status] || 'bg-blush text-wine'
                  }`}
                >
                  {selected.status}
                </span>
              </div>
              <button
                type="button"
                className="text-sm text-wine/70 hover:text-maroon"
                onClick={() => setSelected(null)}
              >
                Close
              </button>
            </div>

            {selected.image?.url && (
              <img
                src={mediaUrl(selected.image.url)}
                alt={selected.businessName}
                onError={onImgError}
                className="mt-4 h-48 w-full rounded-xl object-cover"
              />
            )}

            <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-wine/60">Owner</dt>
                <dd>{selected.owner}</dd>
              </div>
              <div>
                <dt className="text-xs text-wine/60">Category</dt>
                <dd className="capitalize">{selected.category?.replace('-', ' ')}</dd>
              </div>
              <div>
                <dt className="text-xs text-wine/60">Email</dt>
                <dd>{selected.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-wine/60">Phone</dt>
                <dd>{selected.phone}</dd>
              </div>
              <div>
                <dt className="text-xs text-wine/60">City</dt>
                <dd>{selected.city}</dd>
              </div>
              <div>
                <dt className="text-xs text-wine/60">Portfolio</dt>
                <dd>
                  {selected.portfolioLink ? (
                    <a
                      href={selected.portfolioLink}
                      target="_blank"
                      rel="noreferrer"
                      className="text-maroon underline break-all"
                    >
                      {selected.portfolioLink}
                    </a>
                  ) : (
                    '—'
                  )}
                </dd>
              </div>
            </dl>

            <div className="mt-4">
              <p className="text-xs text-wine/60">Description</p>
              <p className="mt-1 whitespace-pre-wrap text-sm">{selected.description || '—'}</p>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button type="button" className="btn-outline" onClick={() => setSelected(null)}>
                Close
              </button>
              {selected.status === 'pending' && (
                <>
                  <button
                    type="button"
                    disabled={busyId === selected._id}
                    className="btn-outline border-wine text-wine"
                    onClick={() => handleAction(selected._id, 'reject')}
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    disabled={busyId === selected._id}
                    className="btn-primary"
                    onClick={() => handleAction(selected._id, 'approve')}
                  >
                    {busyId === selected._id ? 'Working…' : 'Approve & Create Vendor'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
