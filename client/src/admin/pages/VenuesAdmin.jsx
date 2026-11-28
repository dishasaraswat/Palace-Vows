import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { mediaUrl } from '../../api/axios';
import Pagination from '../../components/Pagination';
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
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], pages: 1 });
  const [form, setForm] = useState(empty);
  const [files, setFiles] = useState([]);
  const [editing, setEditing] = useState(null);
  const [del, setDel] = useState(null);
  const [cities, setCities] = useState([]);

  const load = () => {
    api.get('/venues/admin', { params: { q, page, limit: 10 } }).then((r) => setData(r.data));
  };
  useEffect(() => {
    load();
  }, [q, page]);
  useEffect(() => {
    api.get('/cities/admin').then((r) => setCities(r.data)).catch(() => {});
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      files.forEach((f) => fd.append('images', f));
      if (editing) await api.put(`/venues/admin/${editing}`, fd);
      else await api.post('/venues/admin', fd);
      toast.success('Venue saved');
      setForm(empty);
      setFiles([]);
      setEditing(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
  };

  const edit = (v) => {
    setEditing(v._id);
    setForm({
      name: v.name,
      type: v.type,
      city: v.city,
      address: v.address,
      lat: v.lat,
      lng: v.lng,
      description: v.description,
      pricePerPlate: v.pricePerPlate,
      priceStarting: v.priceStarting,
      capacityMin: v.capacityMin,
      capacityMax: v.capacityMax,
      rooms: v.rooms,
      amenities: (v.amenities || []).join(', '),
      rating: v.rating,
      featured: v.featured,
      active: v.active,
    });
  };

  const remove = async () => {
    try {
      await api.delete(`/venues/admin/${del}`);
      toast.success('Deleted');
      setDel(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const toggle = async (id, field, value) => {
    await api.patch(`/venues/admin/${id}/toggle`, { [field]: value });
    load();
  };

  const deleteImg = async (venueId, imageId) => {
    await api.delete(`/venues/admin/${venueId}/images/${imageId}`);
    load();
  };

  return (
    <div>
      <h1 className="font-playfair text-3xl text-maroon">Venues</h1>
      <input className="mt-4 max-w-sm" placeholder="Search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
      <div className="mt-4 overflow-x-auto rounded-2xl bg-white p-4">
        <table className="w-full text-left text-sm">
          <thead>
            <tr>
              <th>Name</th>
              <th>City</th>
              <th>Active</th>
              <th>Featured</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {data.items.map((v) => (
              <tr key={v._id} className="border-t align-top">
                <td className="py-2">
                  {v.name}
                  <div className="mt-1 flex gap-1">
                    {(v.images || []).slice(0, 3).map((img) => (
                      <button key={img._id} type="button" onClick={() => deleteImg(v._id, img._id)} title="Delete image">
                        <img src={mediaUrl(img.url)} alt="" className="h-10 w-10 rounded object-cover" />
                      </button>
                    ))}
                  </div>
                </td>
                <td>{v.city}</td>
                <td>
                  <input type="checkbox" checked={v.active} onChange={(e) => toggle(v._id, 'active', e.target.checked)} />
                </td>
                <td>
                  <input type="checkbox" checked={v.featured} onChange={(e) => toggle(v._id, 'featured', e.target.checked)} />
                </td>
                <td className="space-x-2">
                  <button className="text-maroon" onClick={() => edit(v)}>Edit</button>
                  <button className="text-wine" onClick={() => setDel(v._id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination page={data.page} pages={data.pages} onPage={setPage} />
      </div>

      <form onSubmit={submit} className="mt-8 grid gap-3 rounded-2xl bg-white p-6 md:grid-cols-2">
        <h2 className="font-playfair text-2xl md:col-span-2">{editing ? 'Edit venue' : 'New venue'}</h2>
        <input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
          <option value="hotel">Hotel</option>
          <option value="fort-heritage-resort">Fort / Heritage / Resort</option>
        </select>
        <select required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}>
          <option value="">City</option>
          {cities.map((c) => (
            <option key={c._id}>{c.name}</option>
          ))}
        </select>
        <input placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        <input type="number" step="any" placeholder="Lat" value={form.lat} onChange={(e) => setForm({ ...form, lat: e.target.value })} />
        <input type="number" step="any" placeholder="Lng" value={form.lng} onChange={(e) => setForm({ ...form, lng: e.target.value })} />
        <input type="number" placeholder="Starting price" value={form.priceStarting} onChange={(e) => setForm({ ...form, priceStarting: e.target.value })} />
        <input type="number" placeholder="Per plate" value={form.pricePerPlate} onChange={(e) => setForm({ ...form, pricePerPlate: e.target.value })} />
        <input type="number" placeholder="Min capacity" value={form.capacityMin} onChange={(e) => setForm({ ...form, capacityMin: e.target.value })} />
        <input type="number" placeholder="Max capacity" value={form.capacityMax} onChange={(e) => setForm({ ...form, capacityMax: e.target.value })} />
        <input type="number" placeholder="Rooms" value={form.rooms} onChange={(e) => setForm({ ...form, rooms: e.target.value })} />
        <input type="number" step="0.1" placeholder="Rating" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} />
        <input className="md:col-span-2" placeholder="Amenities (comma)" value={form.amenities} onChange={(e) => setForm({ ...form, amenities: e.target.value })} />
        <textarea className="md:col-span-2" rows={4} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <label className="text-sm">
          Featured <input type="checkbox" checked={!!form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} />
        </label>
        <label className="text-sm">
          Active <input type="checkbox" checked={!!form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} />
        </label>
        <input className="md:col-span-2" type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => setFiles([...e.target.files])} />
        <button className="btn-primary w-fit">{editing ? 'Update' : 'Create'}</button>
      </form>
      <ConfirmDialog open={!!del} onClose={() => setDel(null)} onConfirm={remove} />
    </div>
  );
}
