import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Loader2, Send } from 'lucide-react';
import api from '../api/axios';
import { useCustomer } from '../context/CustomerContext';
import { validateContactFields } from '../utils/formValidation';

export default function EnquiryForm({ kind, targetId, targetName }) {
  const { profile, saveProfile } = useCustomer();
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    name: profile?.name || '',
    email: profile?.email || '',
    phone: profile?.phone || '',
    eventDate: '',
    guests: '',
    message: '',
  });

  useEffect(() => {
    if (!profile) return;
    setForm((prev) => ({
      ...prev,
      name: prev.name || profile.name || '',
      email: prev.email || profile.email || '',
      phone: prev.phone || profile.phone || '',
    }));
  }, [profile]);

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
    setBusy(true);
    try {
      await api.post('/enquiries', {
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        guests: form.guests ? Number(form.guests) : undefined,
        kind,
        targetId,
        targetName,
      });
      saveProfile({ name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim() });
      toast.success('Enquiry sent. We will write back soon.');
      setForm((prev) => ({ ...prev, message: '', eventDate: '', guests: '' }));
    } catch (err) {
      if (err.response?.data?.errors) setErrors(err.response.data.errors);
      toast.error(err.response?.data?.message || 'Could not send enquiry');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-3 rounded-2xl bg-blush p-6">
      <h3 className="font-playfair text-2xl text-maroon">Enquire now</h3>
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
          Phone / WhatsApp <span className="text-red-600" aria-hidden="true">*</span>
        </label>
        <input
          required
          type="tel"
          placeholder="10-digit phone"
          value={form.phone}
          onChange={(e) => updateField('phone', e.target.value)}
          className={errors.phone ? 'border-red-500' : ''}
        />
        {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-wine/75">Event Date</label>
        <input type="date" value={form.eventDate} onChange={(e) => updateField('eventDate', e.target.value)} />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-wine/75">Estimated Guests</label>
        <input type="number" min="1" placeholder="Guests" value={form.guests} onChange={(e) => updateField('guests', e.target.value)} />
      </div>
      <div>
        <label className="mb-1 block text-xs font-medium text-wine/75">Message</label>
        <textarea rows={4} placeholder="Share your dates and requirements" value={form.message} onChange={(e) => updateField('message', e.target.value)} />
      </div>
      <button className="btn-gold w-full" disabled={busy}>
        {busy ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
        {busy ? 'Sending…' : 'Send enquiry'}
      </button>
    </form>
  );
}
