import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import api from '../api/axios';
import GoogleFormEmbed, { isValidGoogleFormUrl } from '../components/GoogleFormEmbed';
import { useSettings } from '../context/SettingsContext';

export default function JoinNetwork() {
  const s = useSettings() || {};
  const [cities, setCities] = useState([]);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    businessName: '',
    category: 'photographer',
    owner: '',
    phone: '',
    email: '',
    city: '',
    portfolioLink: '',
    description: '',
  });
  const [file, setFile] = useState(null);

  useEffect(() => {
    api.get('/cities').then((r) => setCities(r.data)).catch(() => {});
  }, []);

  const onSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (file) fd.append('image', file);
      await api.post('/applications', fd);
      toast.success('Application received');
      setForm({
        businessName: '',
        category: 'photographer',
        owner: '',
        phone: '',
        email: '',
        city: '',
        portfolioLink: '',
        description: '',
      });
      setFile(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <Helmet>
        <title>Join the Network · Colors Events</title>
      </Helmet>
      <h1 className="font-playfair text-4xl text-maroon">Join the network</h1>
      <p className="mt-2 text-wine/70">Photographers and favour studios across Rajasthan are welcome.</p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <input required placeholder="Business name" value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} />
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          <option value="photographer">Photographer</option>
          <option value="wedding-favor">Wedding favor</option>
        </select>
        <input required placeholder="Owner name" value={form.owner} onChange={(e) => setForm({ ...form, owner: e.target.value })} />
        <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <select required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}>
          <option value="">City</option>
          {cities.map((c) => (
            <option key={c._id}>{c.name}</option>
          ))}
        </select>
        <input placeholder="Portfolio link" value={form.portfolioLink} onChange={(e) => setForm({ ...form, portfolioLink: e.target.value })} />
        <textarea rows={4} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        <button className="btn-primary" disabled={busy}>
          {busy ? 'Sending…' : 'Submit application'}
        </button>
      </form>

      {isValidGoogleFormUrl(s.googleFormUrl) && (
        <section className="mt-14">
          <h2 className="mb-4 font-playfair text-2xl text-maroon">Prefer a quick wedding brief?</h2>
          <GoogleFormEmbed url={s.googleFormUrl} title={s.googleFormTitle} />
        </section>
      )}
    </div>
  );
}
