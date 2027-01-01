import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { mediaUrl, onImgError } from '../../api/axios';
import EmptyState from '../../components/EmptyState';
import Pagination from '../../components/Pagination';
import Spinner from '../../components/Spinner';
import ConfirmDialog from '../ConfirmDialog';

const empty = {
  name: '',
  type: 'hotel',
  city: '',
  address: '',
  lat: 26.91,
  lng: 75.78,
  description: '',
  pricePerPlate: 0,
  priceStarting: 0,
  capacityMin: 50,
  capacityMax: 400,
  rooms: 10,
  amenities: 'Banquet lawn, Indoor hall, Parking',
  rating: 4.5,
  featured: false,
  active: true,
};

export default function VenuesAdmin() {
  const [q, setQ] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(empty);
  const [files, setFiles] = useState([]);
  const [editing, setEditing] = useState(null);
  const [editingImages, setEditingImages] = useState([]);
  const [del, setDel] = useState(null);
  const [imgDel, setImgDel] = useState(null);
  const [cities, setCities] = useState([]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const r = await api.get('/venues/admin', {
        params: {
          q: q || undefined,
          type: typeFilter || undefined,
          page,
          limit: 10,
        },
      });
      setData(r.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load venues');
    } finally {
      setLoading(false);
    }
  }, [q, typeFilter, page]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    api
      .get('/cities/admin')
      .then((r) => setCities(Array.isArray(r.data) ? r.data : []))
      .catch(() => {});
  }, []);

  const closeModal = () => {
    setModalOpen(false);
    setForm(empty);
    setFiles([]);
    setEditing(null);
    setEditingImages([]);
  };

  const openNew = () => {
    setForm(empty);
    setFiles([]);
    setEditing(null);
    setEditingImages([]);
    setModalOpen(true);
  };

  const edit = (v) => {
    setEditing(v._id);
    setEditingImages(v.images || []);
    setFiles([]);
    setForm({
      name: v.name || '',
      type: v.type || 'hotel',
      city: v.city || '',
      address: v.address || '',
      lat: v.lat ?? 26.91,
      lng: v.lng ?? 75.78,
      description: v.description || '',
      pricePerPlate: v.pricePerPlate ?? 0,
      priceStarting: v.priceStarting ?? 0,
      capacityMin: v.capacityMin ?? 50,
      capacityMax: v.capacityMax ?? 400,
      rooms: v.rooms ?? 10,
      amenities: (v.amenities || []).join(', '),
      rating: v.rating ?? 4.5,
      featured: !!v.featured,
      active: v.active !== false,
    });
    setModalOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Venue name is required');
      return;
    }
    if (!form.city) {
      toast.error('Please select a city');
      return;
    }
    if (Number(form.priceStarting) < 0 || Number(form.pricePerPlate) < 0) {
      toast.error('Prices cannot be negative');
      return;
    }
    if (Number(form.capacityMin) < 0 || Number(form.capacityMax) < Number(form.capacityMin)) {
      toast.error('Max capacity must be greater than or equal to min capacity');
      return;
    }
    if (Number(form.rating) < 0 || Number(form.rating) > 5) {
      toast.error('Rating must be between 0 and 5');
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      const payload = {
        ...form,
        name: form.name.trim(),
        address: (form.address || '').trim(),
        description: (form.description || '').trim(),
        amenities: form.amenities || '',
      };
      Object.entries(payload).forEach(([k, v]) => fd.append(k, v ?? ''));
      files.forEach((f) => fd.append('images', f));

      if (editing) {
        await api.put(`/venues/admin/${editing}`, fd);
        toast.success('Venue updated');
      } else {
        await api.post('/venues/admin', fd);
        toast.success('Venue created');
      }
      closeModal();
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    try {
      await api.delete(`/venues/admin/${del}`);
      toast.success('Venue deleted');
      if (editing === del) closeModal();
      setDel(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const toggle = async (id, field, value) => {
    try {
      await api.patch(`/venues/admin/${id}/toggle`, { [field]: value });
      toast.success(`Venue ${field} updated`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const confirmDeleteImg = async () => {
    if (!imgDel) return;
    try {
      const res = await api.delete(`/venues/admin/${imgDel.venueId}/images/${imgDel.imageId}`);
      toast.success('Image deleted');
      if (editing === imgDel.venueId) {
        setEditingImages(res.data?.images || []);
      }
      setImgDel(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete image');
    }
  };

  const applyReorder = async (venueId, body, toastLabel) => {
    try {
      const res = await api.patch(`/venues/admin/${venueId}/images/reorder`, body);
      setEditingImages(res.data?.images || []);
      toast.success(toastLabel);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update image order');
    }
  };

  const moveImage = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= editingImages.length) return;
    const next = [...editingImages];
    const [picked] = next.splice(idx, 1);
    next.splice(target, 0, picked);
    applyReorder(
      editing,
      { imageIds: next.map((x) => x._id) },
      target === 0 ? 'Cover image updated' : 'Image order updated'
    );
  };

  const cityOptions =
    form.city && !cities.some((c) => c.name === form.city)
      ? [{ _id: 'current-city', name: form.city }, ...cities]
      : cities;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-playfair text-3xl text-maroon">Venues</h1>
        <button type="button" className="btn-primary" onClick={openNew}>
          + Add venue
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <input
          className="max-w-sm"
          placeholder="Search by name or city"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
        />
        <select
          className="max-w-xs"
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All types</option>
          <option value="hotel">Hotel</option>
          <option value="fort-heritage-resort">Royal Heritage</option>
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
          <EmptyState title="No venues found" text="Try adjusting your search or add a new venue." />
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-2xl bg-white p-4 shadow-card">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-wine/70">
                <th className="py-2">Name</th>
                <th>City</th>
                <th>Active</th>
                <th>Featured</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data.items.map((v) => (
                <tr key={v._id} className="border-t align-top">
                  <td className="py-3 pr-3">
                    <p className="font-medium text-maroon">{v.name}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {(v.images || []).slice(0, 4).map((img, i) => (
                        <div key={img._id || i} className="relative">
                          <img
                            src={mediaUrl(img.url, 200)}
                            alt={v.name}
                            onError={onImgError}
                            className="h-11 w-11 rounded object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => setImgDel({ venueId: v._id, imageId: img._id })}
                            title="Delete image"
                            aria-label="Delete image"
                            className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-maroon text-[11px] leading-none text-cream shadow hover:bg-wine"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                      {(v.images || []).length > 4 && (
                        <span className="rounded-full bg-blush px-2 py-0.5 text-[11px] font-medium text-maroon">
                          +{v.images.length - 4} more
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 pr-3">{v.city}</td>
                  <td className="py-3 pr-3">
                    <input
                      type="checkbox"
                      className="w-auto cursor-pointer"
                      checked={!!v.active}
                      onChange={(e) => toggle(v._id, 'active', e.target.checked)}
                    />
                  </td>
                  <td className="py-3 pr-3">
                    <input
                      type="checkbox"
                      className="w-auto cursor-pointer"
                      checked={!!v.featured}
                      onChange={(e) => toggle(v._id, 'featured', e.target.checked)}
                    />
                  </td>
                  <td className="space-x-3 whitespace-nowrap py-3">
                    <button type="button" className="text-maroon hover:underline" onClick={() => edit(v)}>
                      Edit
                    </button>
                    <button type="button" className="text-wine hover:underline" onClick={() => setDel(v._id)}>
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

      {modalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-card">
            <div className="flex items-center justify-between">
              <h2 className="font-playfair text-2xl text-maroon">
                {editing ? 'Edit venue' : 'New venue'}
              </h2>
              <button
                type="button"
                className="text-sm text-wine/70 hover:text-maroon"
                onClick={closeModal}
              >
                Close
              </button>
            </div>

            <form noValidate onSubmit={submit} className="mt-4 grid gap-3 md:grid-cols-2">
              <input
                required
                placeholder="Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="hotel">Hotel</option>
                <option value="fort-heritage-resort">Royal Heritage</option>
              </select>
              <select required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}>
                <option value="">City</option>
                {cityOptions.map((c) => (
                  <option key={c._id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                placeholder="Address"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
              <input
                type="number"
                step="any"
                placeholder="Lat"
                value={form.lat}
                onChange={(e) => setForm({ ...form, lat: e.target.value })}
              />
              <input
                type="number"
                step="any"
                placeholder="Lng"
                value={form.lng}
                onChange={(e) => setForm({ ...form, lng: e.target.value })}
              />
              <input
                type="number"
                min="0"
                placeholder="Starting price"
                value={form.priceStarting}
                onChange={(e) => setForm({ ...form, priceStarting: e.target.value })}
              />
              <input
                type="number"
                min="0"
                placeholder="Per plate"
                value={form.pricePerPlate}
                onChange={(e) => setForm({ ...form, pricePerPlate: e.target.value })}
              />
              <input
                type="number"
                min="0"
                placeholder="Min capacity"
                value={form.capacityMin}
                onChange={(e) => setForm({ ...form, capacityMin: e.target.value })}
              />
              <input
                type="number"
                min="0"
                placeholder="Max capacity"
                value={form.capacityMax}
                onChange={(e) => setForm({ ...form, capacityMax: e.target.value })}
              />
              <input
                type="number"
                min="0"
                placeholder="Rooms"
                value={form.rooms}
                onChange={(e) => setForm({ ...form, rooms: e.target.value })}
              />
              <input
                type="number"
                step="0.1"
                min="0"
                max="5"
                placeholder="Rating"
                value={form.rating}
                onChange={(e) => setForm({ ...form, rating: e.target.value })}
              />
              <input
                className="md:col-span-2"
                placeholder="Amenities (comma separated)"
                value={form.amenities}
                onChange={(e) => setForm({ ...form, amenities: e.target.value })}
              />
              <textarea
                className="md:col-span-2"
                rows={4}
                placeholder="Description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="w-auto"
                  checked={!!form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                />
                Featured
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="w-auto"
                  checked={!!form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                />
                Active
              </label>

              {editing && editingImages.length > 0 && (
                <div className="md:col-span-2">
                  <p className="mb-2 text-xs font-medium text-wine/70">
                    Current images ({editingImages.length}) · Reorder, Set Cover, or click × to delete
                  </p>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {editingImages.map((img, idx) => (
                      <div
                        key={img._id}
                        className={`relative rounded-xl border p-1.5 ${
                          idx === 0 ? 'border-gold bg-blush/50' : 'border-blush bg-cream/40'
                        }`}
                      >
                        <div className="relative">
                          <img
                            src={mediaUrl(img.url, 300)}
                            alt=""
                            onError={onImgError}
                            className="h-20 w-full rounded-lg object-cover"
                          />
                          {idx === 0 && (
                            <span className="absolute left-1 top-1 rounded bg-gold px-1.5 py-0.5 text-[10px] font-bold text-wine">
                              Cover
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => setImgDel({ venueId: editing, imageId: img._id })}
                            className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-maroon text-xs text-cream shadow hover:bg-wine"
                            title="Delete image"
                            aria-label="Delete image"
                          >
                            ×
                          </button>
                        </div>
                        <div className="mt-1.5 flex items-center justify-between gap-1 text-[11px]">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveImage(idx, -1)}
                            className="rounded border border-gold/40 px-1.5 py-0.5 text-wine hover:bg-blush disabled:opacity-35"
                            title="Move earlier"
                          >
                            ←
                          </button>
                          {idx > 0 ? (
                            <button
                              type="button"
                              onClick={() =>
                                applyReorder(editing, { coverImageId: img._id }, 'Cover image updated')
                              }
                              className="rounded bg-maroon/10 px-1.5 py-0.5 font-medium text-maroon hover:bg-gold/30"
                            >
                              Set Cover
                            </button>
                          ) : (
                            <span className="text-[10px] font-semibold text-maroon">Primary</span>
                          )}
                          <button
                            type="button"
                            disabled={idx === editingImages.length - 1}
                            onClick={() => moveImage(idx, 1)}
                            className="rounded border border-gold/40 px-1.5 py-0.5 text-wine hover:bg-blush disabled:opacity-35"
                            title="Move later"
                          >
                            →
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="md:col-span-2">
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setFiles([...e.target.files])}
                />
                {files.length > 0 && (
                  <p className="mt-1 text-xs text-wine/70">{files.length} new image(s) selected</p>
                )}
              </div>

              <div className="flex justify-end gap-2 md:col-span-2">
                <button type="button" className="btn-outline" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : editing ? 'Update venue' : 'Create venue'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!del}
        title="Delete this venue?"
        onClose={() => setDel(null)}
        onConfirm={remove}
      />
      <ConfirmDialog
        open={!!imgDel}
        title="Delete this image?"
        onClose={() => setImgDel(null)}
        onConfirm={confirmDeleteImg}
      />
    </div>
  );
}
