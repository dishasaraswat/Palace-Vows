import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import EmptyState from '../../components/EmptyState';
import Pagination from '../../components/Pagination';
import Spinner from '../../components/Spinner';
import ConfirmDialog from '../ConfirmDialog';

export default function MessagesAdmin() {
  const [q, setQ] = useState('');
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
      const r = await api.get('/contact/admin', {
        params: {
          q: q || undefined,
          page,
          limit: 10,
        },
      });
      setData(r.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load messages');
    } finally {
      setLoading(false);
    }
  }, [q, page]);

  useEffect(() => {
    load();
  }, [load]);

  const markRead = async (id) => {
    setBusyId(id);
    try {
      const r = await api.patch(`/contact/admin/${id}/read`);
      toast.success('Marked as read');
      if (selected?._id === id) setSelected(r.data);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update message');
    } finally {
      setBusyId('');
    }
  };

  const remove = async () => {
    try {
      await api.delete(`/contact/admin/${del}`);
      toast.success('Message deleted');
      if (selected?._id === del) setSelected(null);
      setDel(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div>
      <h1 className="font-playfair text-3xl text-maroon">Contact Messages</h1>

      <input
        className="mt-4 max-w-sm"
        placeholder="Search name, email, or subject"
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
          <EmptyState title="No messages found" text="Messages from the Contact page will appear here." />
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-2xl bg-white p-4 shadow-card">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-wine/70">
                <th className="py-2">Sender</th>
                <th>Subject</th>
                <th>Message</th>
                <th>Status</th>
                <th>Received</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data.items.map((m) => (
                <tr key={m._id} className="border-t align-top">
                  <td className="py-3 pr-3">
                    <p className="font-medium text-maroon">{m.name}</p>
                    <p className="text-xs text-wine/70">{m.email}</p>
                  </td>
                  <td className="py-3 pr-3">{m.subject || '—'}</td>
                  <td className="max-w-xs py-3 pr-3">
                    <p className="line-clamp-2 text-xs text-wine/80">{m.message}</p>
                  </td>
                  <td className="py-3 pr-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        m.read ? 'bg-emerald-100 text-emerald-800' : 'bg-gold/20 text-wine'
                      }`}
                    >
                      {m.read ? 'Read' : 'Unread'}
                    </span>
                  </td>
                  <td className="py-3 pr-3 text-xs text-wine/70">
                    {m.createdAt ? new Date(m.createdAt).toLocaleDateString() : '—'}
                  </td>
                  <td className="space-x-3 whitespace-nowrap py-3">
                    <button
                      type="button"
                      className="text-maroon hover:underline"
                      onClick={() => setSelected(m)}
                    >
                      View
                    </button>
                    {!m.read && (
                      <button
                        type="button"
                        disabled={busyId === m._id}
                        className="text-emerald-700 hover:underline disabled:opacity-50"
                        onClick={() => markRead(m._id)}
                      >
                        Mark read
                      </button>
                    )}
                    <button
                      type="button"
                      className="text-wine hover:underline"
                      onClick={() => setDel(m._id)}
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
                <h2 className="font-playfair text-2xl text-maroon">{selected.subject || 'Message'}</h2>
                <p className="text-xs text-wine/70">
                  From {selected.name} · {selected.email}
                  {selected.phone ? ` · ${selected.phone}` : ''}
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

            <p className="mt-4 whitespace-pre-wrap rounded-xl bg-blush/50 p-4 text-sm">
              {selected.message}
            </p>

            <div className="mt-6 flex justify-end gap-2">
              <button type="button" className="btn-outline" onClick={() => setSelected(null)}>
                Close
              </button>
              {!selected.read && (
                <button
                  type="button"
                  disabled={busyId === selected._id}
                  className="btn-primary"
                  onClick={() => markRead(selected._id)}
                >
                  {busyId === selected._id ? 'Updating…' : 'Mark as read'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!del}
        title="Delete this message?"
        onClose={() => setDel(null)}
        onConfirm={remove}
      />
    </div>
  );
}
