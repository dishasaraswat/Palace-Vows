import { useCallback, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import EmptyState from '../../components/EmptyState';
import Pagination from '../../components/Pagination';
import Spinner from '../../components/Spinner';
import ConfirmDialog from '../ConfirmDialog';

const PAGE_SIZE = 10;

export default function CitiesAdmin() {
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [active, setActive] = useState(true);
  const [editing, setEditing] = useState(null);
  const [del, setDel] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const r = await api.get('/cities/admin');
      setCities(Array.isArray(r.data) ? r.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load cities');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return cities;
    return cities.filter(
      (c) => c.name?.toLowerCase().includes(term) || c.slug?.toLowerCase().includes(term)
    );
  }, [cities, q]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const closeModal = () => {
    setModalOpen(false);
    setName('');
    setActive(true);
    setEditing(null);
  };

  const openNew = () => {
    setName('');
    setActive(true);
    setEditing(null);
    setModalOpen(true);
  };

  const edit = (city) => {
    setEditing(city._id);
    setName(city.name || '');
    setActive(city.active !== false);
    setModalOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      toast.error('City name is required');
      return;
    }

    setSaving(true);
    try {
      if (editing) {
        await api.put(`/cities/admin/${editing}`, { name: trimmed, active });
        toast.success('City updated');
      } else {
        await api.post('/cities/admin', { name: trimmed });
        toast.success('City added');
      }
      closeModal();
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (city) => {
    try {
      await api.put(`/cities/admin/${city._id}`, { active: !city.active });
      toast.success('City updated');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const remove = async () => {
    try {
      await api.delete(`/cities/admin/${del}`);
      toast.success('City deleted');
      if (editing === del) closeModal();
      setDel(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-playfair text-3xl text-maroon">Cities</h1>
        <button type="button" className="btn-primary" onClick={openNew}>
          + Add city
        </button>
      </div>

      <input
        className="mt-4 max-w-sm"
        placeholder="Search cities"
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
      ) : pageItems.length === 0 ? (
        <div className="mt-4">
          <EmptyState title="No cities found" text="Add Rajasthan wedding destinations." />
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-2xl bg-white p-4 shadow-card">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-wine/70">
                <th className="py-2">City</th>
                <th>Slug</th>
                <th>Active</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {pageItems.map((c) => (
                <tr key={c._id} className="border-t">
                  <td className="py-3 pr-3 font-medium text-maroon">{c.name}</td>
                  <td className="py-3 pr-3 text-wine/70">{c.slug}</td>
                  <td className="py-3 pr-3">
                    <input
                      type="checkbox"
                      className="w-auto cursor-pointer"
                      checked={!!c.active}
                      onChange={() => toggleActive(c)}
                    />
                  </td>
                  <td className="space-x-3 whitespace-nowrap py-3 text-right">
                    <button type="button" className="text-maroon hover:underline" onClick={() => edit(c)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="text-wine hover:underline"
                      onClick={() => setDel(c._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={safePage} pages={pages} onPage={setPage} />
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-card">
            <div className="flex items-center justify-between">
              <h2 className="font-playfair text-2xl text-maroon">
                {editing ? 'Edit city' : 'Add city'}
              </h2>
              <button
                type="button"
                className="text-sm text-wine/70 hover:text-maroon"
                onClick={closeModal}
              >
                Close
              </button>
            </div>

            <form noValidate onSubmit={submit} className="mt-4 grid gap-3">
              <input
                required
                placeholder="City name (e.g., Jaipur)"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              {editing && (
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="w-auto"
                    checked={!!active}
                    onChange={(e) => setActive(e.target.checked)}
                  />
                  Active
                </label>
              )}
              <div className="mt-2 flex justify-end gap-2">
                <button type="button" className="btn-outline" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : editing ? 'Update city' : 'Add city'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!del}
        title="Delete this city?"
        onClose={() => setDel(null)}
        onConfirm={remove}
      />
    </div>
  );
}
