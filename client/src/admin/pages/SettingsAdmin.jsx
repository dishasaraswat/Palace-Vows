import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../api/axios';
import Spinner from '../../components/Spinner';

const empty = {
  phone: '',
  email: '',
  address: '',
  whatsapp: '',
  socials: {
    instagram: '',
    facebook: '',
    youtube: '',
  },
  mapEmbed: '',
  googleFormUrl: '',
  googleFormTitle: '',
};

export default function SettingsAdmin() {
  const [form, setForm] = useState(empty);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const r = await api.get('/settings');
      const d = r.data || {};
      setForm({
        phone: d.phone || '',
        email: d.email || '',
        address: d.address || '',
        whatsapp: d.whatsapp || '',
        socials: {
          instagram: d.socials?.instagram || '',
          facebook: d.socials?.facebook || '',
          youtube: d.socials?.youtube || '',
        },
        mapEmbed: d.mapEmbed || '',
        googleFormUrl: d.googleFormUrl || '',
        googleFormTitle: d.googleFormTitle || '',
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.phone.trim()) {
      toast.error('Phone is required');
      return;
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      toast.error('Please enter a valid email address');
      return;
    }
    if (!form.address.trim()) {
      toast.error('Address is required');
      return;
    }
    const urlFields = [
      ['Instagram URL', form.socials.instagram.trim()],
      ['Facebook URL', form.socials.facebook.trim()],
      ['YouTube URL', form.socials.youtube.trim()],
      ['Map Embed URL', form.mapEmbed.trim()],
    ];
    for (const [label, val] of urlFields) {
      if (val && !/^https?:\/\/.+/i.test(val)) {
        toast.error(`${label} must start with http:// or https://`);
        return;
      }
    }
    const gForm = form.googleFormUrl.trim();
    if (gForm && !/^https:\/\/docs\.google\.com\/forms(\/|$)/i.test(gForm)) {
      toast.error('Google Form URL must start with https://docs.google.com/forms');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        phone: form.phone.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
        whatsapp: form.whatsapp.trim(),
        socials: {
          instagram: form.socials.instagram.trim(),
          facebook: form.socials.facebook.trim(),
          youtube: form.socials.youtube.trim(),
        },
        mapEmbed: form.mapEmbed.trim(),
        googleFormUrl: form.googleFormUrl.trim(),
        googleFormTitle: form.googleFormTitle.trim(),
      };
      const r = await api.put('/settings/admin', payload);
      const d = r.data || payload;
      setForm({
        phone: d.phone || '',
        email: d.email || '',
        address: d.address || '',
        whatsapp: d.whatsapp || '',
        socials: {
          instagram: d.socials?.instagram || '',
          facebook: d.socials?.facebook || '',
          youtube: d.socials?.youtube || '',
        },
        mapEmbed: d.mapEmbed || '',
        googleFormUrl: d.googleFormUrl || '',
        googleFormTitle: d.googleFormTitle || '',
      });
      toast.success('Settings saved');
      window.dispatchEvent(new Event('ce-settings-updated'));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div>
      <h1 className="font-playfair text-3xl text-maroon">Site Settings</h1>
      <p className="mt-1 text-sm text-wine/70">
        Used across the website footer and Contact page.
      </p>

      {error && (
        <div className="mt-4 flex items-center justify-between rounded-2xl border border-maroon/30 bg-white p-4 text-sm text-maroon">
          <span>{error}</span>
          <button type="button" className="btn-outline px-4 py-1.5 text-xs" onClick={load}>
            Retry
          </button>
        </div>
      )}

      <form noValidate onSubmit={submit} className="mt-6 grid max-w-2xl gap-4 rounded-2xl bg-white p-6 shadow-card">
        <div>
          <label className="mb-1 block text-xs font-medium text-wine/70">Phone</label>
          <input
            required
            placeholder="+91 141 000 0000"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-wine/70">Email</label>
          <input
            required
            type="email"
            placeholder="hello@colorsevents.com"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-wine/70">Office address</label>
          <textarea
            required
            rows={2}
            placeholder="C-Scheme, Jaipur, Rajasthan 302001"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-wine/70">
            WhatsApp number (digits with country code, e.g. 919876543210)
          </label>
          <input
            placeholder="919876543210"
            value={form.whatsapp}
            onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-wine/70">Instagram URL</label>
            <input
              type="url"
              placeholder="https://instagram.com/..."
              value={form.socials.instagram}
              onChange={(e) =>
                setForm({ ...form, socials: { ...form.socials, instagram: e.target.value } })
              }
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-wine/70">Facebook URL</label>
            <input
              type="url"
              placeholder="https://facebook.com/..."
              value={form.socials.facebook}
              onChange={(e) =>
                setForm({ ...form, socials: { ...form.socials, facebook: e.target.value } })
              }
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-wine/70">YouTube URL</label>
            <input
              type="url"
              placeholder="https://youtube.com/..."
              value={form.socials.youtube}
              onChange={(e) =>
                setForm({ ...form, socials: { ...form.socials, youtube: e.target.value } })
              }
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-wine/70">Google Maps Embed URL</label>
          <input
            type="url"
            placeholder="https://maps.google.com/maps?..."
            value={form.mapEmbed}
            onChange={(e) => setForm({ ...form, mapEmbed: e.target.value })}
          />
        </div>

        <div className="grid gap-3 border-t border-blush pt-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-wine/70">Google Form Title</label>
            <input
              placeholder="Plan Your Wedding With Us"
              value={form.googleFormTitle}
              onChange={(e) => setForm({ ...form, googleFormTitle: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-wine/70">
              Google Form URL (https://docs.google.com/forms/...)
            </label>
            <input
              type="url"
              placeholder="https://docs.google.com/forms/d/e/.../viewform"
              value={form.googleFormUrl}
              onChange={(e) => setForm({ ...form, googleFormUrl: e.target.value })}
            />
          </div>
        </div>

        <button className="btn-primary w-fit" disabled={saving}>
          {saving ? 'Saving…' : 'Save settings'}
        </button>
      </form>
    </div>
  );
}
