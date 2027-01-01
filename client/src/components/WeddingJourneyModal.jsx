import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Loader2, Send, Sparkles, UserRound, X } from 'lucide-react';
import api from '../api/axios';
import { useCustomer } from '../context/CustomerContext';
import { validateContactFields } from '../utils/formValidation';

const BUDGET_OPTIONS = [
  'Boutique (₹18L – ₹32L)',
  'Premium Heritage (₹35L – ₹65L)',
  'Royal Palace (₹75L – ₹1.8Cr+)',
  'Flexible / Custom Budget',
];

function JourneyModal() {
  const { profile, saveProfile, journeyOpen, journeyPrefill, closeJourney } = useCustomer();
  const [cities, setCities] = useState([]);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    city: '',
    month: '',
    guests: '',
    budget: '',
    message: '',
  });

  useEffect(() => {
    if (!journeyOpen) return;
    api
      .get('/cities')
      .then((r) => setCities(Array.isArray(r.data) ? r.data : []))
      .catch(() => {});
    setErrors({});
    setForm({
      name: profile?.name || '',
      phone: profile?.phone || '',
      email: profile?.email || '',
      city: journeyPrefill?.city || '',
      month: journeyPrefill?.month || '',
      guests: journeyPrefill?.guests ? String(journeyPrefill.guests) : '',
      budget: journeyPrefill?.budget || '',
      message: journeyPrefill?.message || '',
    });
  }, [journeyOpen, profile, journeyPrefill]);

  if (!journeyOpen) return null;

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const fieldErrors = validateContactFields(form);
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }

    const name = form.name.trim();
    const phone = form.phone.trim();
    const email = form.email.trim();
    setBusy(true);
    try {
      await api.post('/enquiries', {
        kind: 'consultation',
        source: 'wedding-journey',
        targetName: journeyPrefill?.targetName || 'Wedding Journey',
        name,
        phone,
        email,
        city: form.city.trim(),
        month: form.month.trim(),
        guests: form.guests ? Number(form.guests) : undefined,
        budget: form.budget.trim(),
        message: form.message.trim(),
      });
      saveProfile({ name, phone, email });
      toast.success('Wedding journey started! Our Jaipur planner will reach out soon.');
      closeJourney();
    } catch (err) {
      if (err.response?.data?.errors) setErrors(err.response.data.errors);
      toast.error(err.response?.data?.message || 'Could not submit your wedding journey');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={closeJourney}
    >
      <div
        className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-gold/30 bg-cream p-6 shadow-2xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-gold">
              <Sparkles size={14} /> PALACE VOWS CONCIERGE
            </p>
            <h2 className="mt-1 font-playfair text-2xl text-maroon sm:text-3xl">
              Start my Wedding Journey
            </h2>
            <p className="mt-1 text-xs text-wine/75 sm:text-sm">
              Share your vision and get a tailored Rajasthan venue shortlist within 24 hours.
            </p>
          </div>
          <button
            type="button"
            onClick={closeJourney}
            aria-label="Close modal"
            className="rounded-full p-2 text-wine/70 transition hover:bg-blush hover:text-maroon"
          >
            <X size={18} />
          </button>
        </div>

        <form noValidate onSubmit={onSubmit} className="mt-5 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-wine/75">
              Full Name <span className="text-red-600" aria-hidden="true">*</span>
            </label>
            <input
              required
              placeholder="Your name"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              className={errors.name ? 'border-red-500' : ''}
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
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
            <label className="mb-1 block text-xs font-medium text-wine/75">Preferred City</label>
            <select value={form.city} onChange={(e) => updateField('city', e.target.value)}>
              <option value="">Any Rajasthan City</option>
              {cities.map((c) => (
                <option key={c._id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-wine/75">Wedding Date / Month</label>
            <input
              placeholder="e.g. Nov 2026 or 14 Dec 2026"
              value={form.month}
              onChange={(e) => updateField('month', e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-wine/75">Estimated Guests</label>
            <input
              type="number"
              min="1"
              placeholder="e.g. 250"
              value={form.guests}
              onChange={(e) => updateField('guests', e.target.value)}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-wine/75">Wedding Budget</label>
            <select value={form.budget} onChange={(e) => updateField('budget', e.target.value)}>
              <option value="">Select estimated budget</option>
              {form.budget && !BUDGET_OPTIONS.includes(form.budget) && (
                <option value={form.budget}>{form.budget}</option>
              )}
              {BUDGET_OPTIONS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-wine/75">Message &amp; Preferences</label>
            <textarea
              rows={3}
              placeholder="Courtyard pheras, lakeside sangeet, room count..."
              value={form.message}
              onChange={(e) => updateField('message', e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2 sm:col-span-2">
            <button type="button" onClick={closeJourney} className="btn-outline">
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="btn-gold font-semibold"
            >
              {busy ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
              {busy ? 'Sending…' : 'Submit Journey'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function EditProfileModal() {
  const { profile, saveProfile, profileEditOpen, closeProfileEdit } = useCustomer();
  const [form, setForm] = useState({ name: '', phone: '', email: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!profileEditOpen) return;
    setErrors({});
    setForm({
      name: profile?.name || '',
      phone: profile?.phone || '',
      email: profile?.email || '',
    });
  }, [profileEditOpen, profile]);

  if (!profileEditOpen) return null;

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const onSave = (e) => {
    e.preventDefault();
    const fieldErrors = validateContactFields(form);
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }
    saveProfile({
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
    });
    toast.success('Profile updated');
    closeProfileEdit();
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onClick={closeProfileEdit}
    >
      <div
        className="w-full max-w-md rounded-3xl border border-gold/30 bg-cream p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              <UserRound size={14} /> MY PROFILE
            </p>
            <h2 className="mt-1 font-playfair text-2xl text-maroon">Edit Customer Profile</h2>
          </div>
          <button
            type="button"
            onClick={closeProfileEdit}
            aria-label="Close modal"
            className="rounded-full p-2 text-wine/70 transition hover:bg-blush hover:text-maroon"
          >
            <X size={18} />
          </button>
        </div>

        <form noValidate onSubmit={onSave} className="mt-4 space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-wine/75">
              Full Name <span className="text-red-600" aria-hidden="true">*</span>
            </label>
            <input
              required
              placeholder="Your name"
              value={form.name}
              onChange={(e) => updateField('name', e.target.value)}
              className={errors.name ? 'border-red-500' : ''}
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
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
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={closeProfileEdit} className="btn-outline">
              Cancel
            </button>
            <button type="submit" className="btn-gold">
              Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function WeddingJourneyModal() {
  return (
    <>
      <JourneyModal />
      <EditProfileModal />
    </>
  );
}
