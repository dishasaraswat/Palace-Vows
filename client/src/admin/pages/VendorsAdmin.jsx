import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { mediaUrl } from '../../api/axios';
import EmptyState from '../../components/EmptyState';
import Pagination from '../../components/Pagination';
import Spinner from '../../components/Spinner';
import ConfirmDialog from '../ConfirmDialog';

const empty = {
  name: '',
  category: 'photographer',
  city: '',
  startingPrice: 0,
  phone: '',
  email: '',
  description: '',
  featured: false,
  active: true,
};

export default function VendorsAdmin() {
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState(empty);
  const [files, setFiles] = useState([]);
  const [editing, setEditing] = useState(null);
  const [editingImages, setEditingImages] = useState([]);
  const [del, setDel] = useState(null);
  const [cities, setCities] = useState([]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const r = await api.get('/vendors/admin', {
        params: {
          q: q || undefined,
          category: category || undefined,
          page,
          limit: 10,
        },
      });
      setData(r.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load vendors');
    } finally {
      setLoading(false);
    }
  }, [q, category, page]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    api
      .get('/cities/admin')
      .then((r) => setCities(r.data || []))
      .catch(() => {});
  }, []);

  const resetForm = () => {
    setForm(empty);
    setFiles([]);
    setEditing(null);
    setEditingImages([]);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Vendor name is required');
      return;
    }
    if (!form.city) {
      toast.error('Please select a city');
      return;
    }
    if (Number(form.startingPrice) < 0) {
      toast.error('Starting price cannot be negative');
      return;
    }
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      toast.error('Please enter a valid email address');
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries({
        ...form,
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        description: form.description.trim(),
      }).forEach(([k, v]) => fd.append(k, v));
      files.forEach((f) => fd.append('images', f));

      if (editing) {
        await api.put(`/vendors/admin/${editing}`, fd);
        toast.success('Vendor updated');
      } else {
        await api.post('/vendors/admin', fd);
        toast.success('Vendor created');
      }
      resetForm();
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const edit = (v) => {
    setEditing(v._id);
    setEditingImages(v.images || []);
    setFiles([]);
    setForm({
      name: v.name || '',
      category: v.category || 'photographer',
      city: v.city || '',
      startingPrice: v.startingPrice ?? 0,
      phone: v.phone || '',
      email: v.email || '',
      description: v.description || '',
      featured: !!v.featured,
      active: v.active !== false,
    });
  };

  const remove = async () => {
    try {
      await api.delete(`/vendors/admin/${del}`);
      toast.success('Vendor deleted');
      if (editing === del) resetForm();
      setDel(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const toggle = async (id, field, value) => {
    try {
      await api.put(`/vendors/admin/${id}`, { [field]: value });
      toast.success(`Vendor ${field} updated`);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const deleteImg = async (vendorId, imageId) => {
    try {
      const res = await api.delete(`/vendors/admin/${vendorId}/images/${imageId}`);
      toast.success('Image deleted');
      if (editing === vendorId) {
        setEditingImages(res.data?.images || []);
      }
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete image');
    }
  };

  return (
    <div>
      <h1 className="font-playfair text-3xl text-maroon">Vendors</h1>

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
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All categories</option>
          <option value="photographer">Photographer</option>
          <option value="wedding-favor">Wedding favor</option>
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
          <EmptyState title="No vendors found" text="Try adjusting your search or add a new vendor below." />
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-2xl bg-white p-4 shadow-card">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-wine/70">
                <th className="py-2">Vendor</th>
                <th>Category</th>
                <th>City</th>
                <th>Starting</th>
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
                    {v.email && <p className="text-xs text-wine/60">{v.email}</p>}
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {(v.images || []).map((img) => (
                        <button
                          key={img._id}
                          type="button"
                          onClick={() => deleteImg(v._id, img._id)}
                          title="Delete image"
                          className="group relative"
                        >
                          <img src={mediaUrl(img.url)} alt="" className="h-10 w-10 rounded object-cover" />
                          <span className="absolute inset-0 hidden items-center justify-center rounded bg-wine/70 text-[10px] text-cream group-hover:flex">
                            ×
                          </span>
                        </button>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 pr-3 capitalize">{v.category?.replace('-', ' ')}</td>
                  <td className="py-3 pr-3">{v.city}</td>
                  <td className="py-3 pr-3">
                    {v.startingPrice ? `₹${Number(v.startingPrice).toLocaleString('en-IN')}` : '—'}
                  </td>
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

      <form onSubmit={submit} className="mt-8 grid gap-3 rounded-2xl bg-white p-6 shadow-card md:grid-cols-2">
        <div className="flex items-center justify-between md:col-span-2">
          <h2 className="font-playfair text-2xl text-maroon">{editing ? 'Edit vendor' : 'New vendor'}</h2>
          {editing && (
            <button type="button" className="btn-outline px-4 py-1.5 text-xs" onClick={resetForm}>
              Cancel edit
            </button>
          )}
        </div>
        <input
          required
          placeholder="Vendor name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          <option value="photographer">Photographer</option>
          <option value="wedding-favor">Wedding favor</option>
        </select>
        <select required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}>
          <option value="">Select city</option>
          {cities.map((c) => (
            <option key={c._id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          type="number"
          min="0"
          placeholder="Starting price (INR)"
          value={form.startingPrice}
          onChange={(e) => setForm({ ...form, startingPrice: e.target.value })}
        />
        <input
          placeholder="Phone"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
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
            <p className="mb-2 text-xs font-medium text-wine/70">Current images (click × to delete)</p>
            <div className="flex flex-wrap gap-2">
              {editingImages.map((img) => (
                <div key={img._id} className="relative">
                  <img src={mediaUrl(img.url)} alt="" className="h-16 w-16 rounded-lg object-cover" />
                  <button
                    type="button"
                    onClick={() => deleteImg(editing, img._id)}
                    className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-maroon text-xs text-cream"
                    title="Delete image"
                  >
                    ×
                  </button>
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
        <button className="btn-primary w-fit" disabled={saving}>
          {saving ? 'Saving…' : editing ? 'Update vendor' : 'Create vendor'}
        </button>
      </form>

      <ConfirmDialog
        open={!!del}
        title="Delete this vendor?"
        onClose={() => setDel(null)}
        onConfirm={remove}
      />
    </div>
  );
}
