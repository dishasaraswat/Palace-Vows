import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { Loader2, Send } from 'lucide-react';
import api from '../api/axios';
import { isValidHttpUrl, validateContactFields } from '../utils/formValidation';

export default function JoinNetwork() {
  const [cities, setCities] = useState([]);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});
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

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const fieldErrors = validateContactFields({
      name: form.owner,
      phone: form.phone,
      email: form.email,
    });
    const nextErrors = {};
    if (!form.businessName.trim()) nextErrors.businessName = 'Business name is required';
    if (fieldErrors.name) nextErrors.owner = 'Owner name is required';
    if (fieldErrors.phone) nextErrors.phone = fieldErrors.phone;
    if (fieldErrors.email) nextErrors.email = fieldErrors.email;
    if (!form.city) nextErrors.city = 'Please select a city';
    if (form.portfolioLink.trim() && !isValidHttpUrl(form.portfolioLink)) {
      nextErrors.portfolioLink = 'Portfolio link must start with http:// or https://';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setBusy(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, String(v || '').trim()));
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
      if (err.response?.data?.errors) setErrors(err.response.data.errors);
      toast.error(err.response?.data?.message || 'Could not submit');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <Helmet>
        <title>Join the Network · Palace Vows</title>
      </Helmet>
      <h1 className="font-playfair text-4xl text-maroon">Join the network</h1>
      <p className="mt-2 text-wine/70">Photographers and favour studios across Rajasthan are welcome.</p>
      <form noValidate onSubmit={onSubmit} className="mt-8 space-y-4">
        <div>
          <label className="mb-1 block text-xs font-medium text-wine/75">
            Business Name <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <input
            required
            placeholder="Studio or brand name"
            value={form.businessName}
            onChange={(e) => updateField('businessName', e.target.value)}
            className={errors.businessName ? 'border-red-500' : ''}
          />
          {errors.businessName && <p className="mt-1 text-xs text-red-600">{errors.businessName}</p>}
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-wine/75">Category</label>
          <select value={form.category} onChange={(e) => updateField('category', e.target.value)}>
            <option value="photographer">Photographer</option>
            <option value="wedding-favor">Wedding favor</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-wine/75">
            Owner Name <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <input
            required
            placeholder="Full name"
            value={form.owner}
            onChange={(e) => updateField('owner', e.target.value)}
            className={errors.owner ? 'border-red-500' : ''}
          />
          {errors.owner && <p className="mt-1 text-xs text-red-600">{errors.owner}</p>}
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-wine/75">
            Phone / WhatsApp <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <input
            required
            type="tel"
            placeholder="10-digit phone (e.g. 9876543210)"
            value={form.phone}
            onChange={(e) => updateField('phone', e.target.value)}
            className={errors.phone ? 'border-red-500' : ''}
          />
          {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-wine/75">
            Email <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <input
            required
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={(e) => updateField('email', e.target.value)}
            className={errors.email ? 'border-red-500' : ''}
          />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-wine/75">
            Rajasthan City <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <select
            required
            value={form.city}
            onChange={(e) => updateField('city', e.target.value)}
            className={errors.city ? 'border-red-500' : ''}
          >
            <option value="">Select city</option>
            {cities.map((c) => (
              <option key={c._id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
          {errors.city && <p className="mt-1 text-xs text-red-600">{errors.city}</p>}
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-wine/75">Portfolio Link</label>
          <input
            type="url"
            placeholder="https://..."
            value={form.portfolioLink}
            onChange={(e) => updateField('portfolioLink', e.target.value)}
            className={errors.portfolioLink ? 'border-red-500' : ''}
          />
          {errors.portfolioLink && <p className="mt-1 text-xs text-red-600">{errors.portfolioLink}</p>}
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-wine/75">Description</label>
          <textarea rows={4} placeholder="Tell couples about your style and experience" value={form.description} onChange={(e) => updateField('description', e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-wine/75">Featured Portfolio Image</label>
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        </div>
        <button className="btn-gold" disabled={busy}>
          {busy ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
          {busy ? 'Sending…' : 'Submit application'}
        </button>
      </form>
    </div>
  );
}
