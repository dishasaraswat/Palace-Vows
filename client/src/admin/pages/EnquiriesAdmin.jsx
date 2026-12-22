import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import EmptyState from '../../components/EmptyState';
import Pagination from '../../components/Pagination';
import Spinner from '../../components/Spinner';
import ConfirmDialog from '../ConfirmDialog';

const statusBadge = {
  new: 'bg-gold/20 text-wine',
  contacted: 'bg-amber-100 text-amber-900',
  closed: 'bg-emerald-100 text-emerald-800',
};

const PAGE_SIZE = 10;

export default function EnquiriesAdmin() {
  const [q, setQ] = useState('');
  const [kind, setKind] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [del, setDel] = useState(null);
  const [busyId, setBusyId] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const r = await api.get('/enquiries/admin', {
        params: {
          q: q || undefined,
          kind: kind || undefined,
          status: status || undefined,
          page,
          limit: PAGE_SIZE,
        },
      });
      setData(r.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load enquiries');
    } finally {
      setLoading(false);
    }
  }, [q, kind, status, page]);

  useEffect(() => {
    load();
  }, [load]);

  const updateStatus = async (id, nextStatus) => {
    setBusyId(id);
    try {
      await api.patch(`/enquiries/admin/${id}`, { status: nextStatus });
      toast.success('Enquiry status updated');
      if (selected?._id === id) {
        setSelected((prev) => (prev ? { ...prev, status: nextStatus } : null));
      }
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Status update failed');
    } finally {
      setBusyId('');
    }
  };

  const remove = async () => {
    try {
      await api.delete(`/enquiries/admin/${del}`);
      toast.success('Enquiry deleted');
      if (selected?._id === del) setSelected(null);
      setDel(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div>
      <h1 className="font-playfair text-3xl text-maroon">Enquiries</h1>

      <div className="mt-4 flex flex-wrap gap-3">
        <input
          className="max-w-sm"
          placeholder="Search name, email, or target"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
        />
        <select
          className="max-w-xs"
          value={kind}
          onChange={(e) => {
            setKind(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All types</option>
          <option value="venue">Venue</option>
          <option value="vendor">Vendor</option>
          <option value="consultation">Consultation</option>
        </select>
        <select
          className="max-w-xs"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All statuses</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="closed">Closed</option>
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
          <EmptyState title="No enquiries found" text="Wedding venue and vendor enquiries will appear here." />
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-2xl bg-white p-4 shadow-card">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-wine/70">
                <th className="py-2">Contact</th>
                <th>Type</th>
                <th>For</th>
                <th>Event / Guests</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data.items.map((item) => (
                <tr key={item._id} className="border-t align-top">
                  <td className="py-3 pr-3">
                    <p className="font-medium text-maroon">{item.name}</p>
                    <p className="text-xs text-wine/70">{item.email}</p>
                    <p className="text-xs text-wine/60">{item.phone}</p>
                  </td>
                  <td className="py-3 pr-3 capitalize">
                    <div>{item.kind}</div>
                    {item.source && (
                      <span className="mt-1 inline-block rounded-full bg-gold/25 px-2 py-0.5 text-[10px] font-medium lowercase text-wine">
                        {item.source}
                      </span>
                    )}
                  </td>
                  <td className="py-3 pr-3">{item.targetName || '—'}</td>
                  <td className="py-3 pr-3 text-xs text-wine/80">
                    <div>
                      {item.eventDate
                        ? new Date(item.eventDate).toLocaleDateString()
                        : item.month || 'No date'}
                    </div>
                    <div>
                      {item.guests ? `${item.guests} guests` : '—'}
                      {item.budget ? ` · ${item.budget}` : ''}
                    </div>
                  </td>
                  <td className="py-3 pr-3">
                    <select
                      disabled={busyId === item._id}
                      className={`w-auto rounded-full px-3 py-1 text-xs font-medium capitalize ${
                        statusBadge[item.status] || 'bg-blush text-wine'
                      }`}
                      value={item.status}
                      onChange={(e) => updateStatus(item._id, e.target.value)}
                    >
                      <option value="new">new</option>
                      <option value="contacted">contacted</option>
                      <option value="closed">closed</option>
                    </select>
                  </td>
                  <td className="space-x-3 whitespace-nowrap py-3">
                    <button
                      type="button"
                      className="text-maroon hover:underline"
                      onClick={() => setSelected(item)}
                    >
                      View
                    </button>
                    <button
                      type="button"
                      className="text-wine hover:underline"
                      onClick={() => setDel(item._id)}
                    >
                      Delete
                    </button>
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
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-card">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-playfair text-2xl text-maroon">{selected.name}</h2>
                <p className="text-xs capitalize text-wine/70">
                  {selected.kind} enquiry · {selected.targetName || '—'}
                  {selected.source ? ` · source: ${selected.source}` : ''}
                </p>
              </div>
              <button
                type="button"
                className="text-sm text-wine/70 hover:text-maroon"
                onClick={() => setSelected(null)}
              >
                Close
              </button>
            </div>

            <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs text-wine/60">Email</dt>
                <dd>{selected.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-wine/60">Phone</dt>
                <dd>{selected.phone}</dd>
              </div>
              <div>
                <dt className="text-xs text-wine/60">Event date / Month</dt>
                <dd>{selected.eventDate ? new Date(selected.eventDate).toLocaleDateString() : selected.month || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-wine/60">Guests</dt>
                <dd>{selected.guests || '—'}</dd>
              </div>
              {selected.budget && (
                <div>
                  <dt className="text-xs text-wine/60">Budget</dt>
                  <dd>{selected.budget}</dd>
                </div>
              )}
              {selected.city && (
                <div>
                  <dt className="text-xs text-wine/60">Preferred City</dt>
                  <dd>{selected.city}</dd>
                </div>
              )}
            </dl>

            <div className="mt-4">
              <p className="text-xs text-wine/60">Message</p>
              <p className="mt-1 whitespace-pre-wrap rounded-xl bg-blush/50 p-3 text-sm">
                {selected.message || 'No message provided.'}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between gap-2">
              <select
                disabled={busyId === selected._id}
                className="w-auto text-sm capitalize"
                value={selected.status}
                onChange={(e) => updateStatus(selected._id, e.target.value)}
              >
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="closed">Closed</option>
              </select>
              <button type="button" className="btn-outline" onClick={() => setSelected(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!del}
        title="Delete this enquiry?"
        onClose={() => setDel(null)}
        onConfirm={remove}
      />
    </div>
  );
}
