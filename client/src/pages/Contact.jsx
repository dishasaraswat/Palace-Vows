import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { Loader2, Mail, MessageCircle, Phone, Send } from 'lucide-react';
import api from '../api/axios';
import SocialLinks from '../components/SocialLinks';
import { useCustomer } from '../context/CustomerContext';
import { useSettings } from '../context/SettingsContext';
import { buildWhatsAppHref, validateContactFields } from '../utils/formValidation';

export default function Contact() {
  const s = useSettings() || {};
  const { profile, saveProfile } = useCustomer();
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({
    name: profile?.name || '',
    email: profile?.email || '',
    phone: profile?.phone || '',
    subject: '',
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
    const fieldErrors = validateContactFields(form, { requireMessage: true });
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }
    setBusy(true);
    try {
      await api.post('/contact', {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });
      saveProfile({ name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim() });
      toast.success('Message sent');
      setForm((prev) => ({ ...prev, subject: '', message: '' }));
    } catch (err) {
      if (err.response?.data?.errors) setErrors(err.response.data.errors);
      toast.error(err.response?.data?.message || 'Could not send');
    } finally {
      setBusy(false);
    }
  };

  const waHref = buildWhatsAppHref(s.whatsapp);
  const hasAnySocial = Boolean(
    String(s.socials?.instagram || '').trim() ||
      String(s.socials?.facebook || '').trim() ||
      String(s.socials?.youtube || '').trim() ||
      waHref
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <Helmet>
        <title>Contact · Palace Vows</title>
      </Helmet>
      <p className="text-xs uppercase tracking-[0.25em] text-gold">JAIPUR PLANNING DESK</p>
      <h1 className="mt-2 font-playfair text-4xl text-maroon">Contact us</h1>
      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <form noValidate onSubmit={onSubmit} className="space-y-3 rounded-3xl bg-white p-6 shadow-card sm:p-8">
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
              placeholder="10-digit phone (e.g. 9876543210)"
              value={form.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              className={errors.phone ? 'border-red-500' : ''}
            />
            {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-wine/75">Subject</label>
            <input
              placeholder="Subject"
              value={form.subject}
              onChange={(e) => updateField('subject', e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-wine/75">
              Message <span className="text-red-600" aria-hidden="true">*</span>
            </label>
            <textarea
              required
              rows={5}
              placeholder="How can we help with your celebration?"
              value={form.message}
              onChange={(e) => updateField('message', e.target.value)}
              className={errors.message ? 'border-red-500' : ''}
            />
            {errors.message && <p className="mt-1 text-xs text-red-600">{errors.message}</p>}
          </div>
          <button type="submit" className="btn-gold w-full py-3" disabled={busy}>
            {busy ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
            {busy ? 'Sending…' : 'Send'}
          </button>
        </form>

        <div className="space-y-5">
          <div className="space-y-3 rounded-3xl bg-white p-6 shadow-card">
            <h2 className="font-playfair text-2xl text-maroon">Reach our concierge</h2>
            {s.phone && (
              <a
                href={`tel:${String(s.phone).replace(/\s+/g, '')}`}
                className="flex items-center gap-2.5 text-sm text-wine hover:text-maroon"
              >
                <Phone size={16} className="text-gold" />
                <span>{s.phone}</span>
              </a>
            )}
            {s.email && (
              <a
                href={`mailto:${s.email}`}
                className="flex items-center gap-2.5 text-sm text-wine hover:text-maroon"
              >
                <Mail size={16} className="text-gold" />
                <span>{s.email}</span>
              </a>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {waHref && (
                <a className="btn-gold" href={waHref} target="_blank" rel="noopener noreferrer">
                  <MessageCircle size={16} /> WhatsApp
                </a>
              )}
            </div>

            {hasAnySocial && (
              <div className="border-t border-blush pt-4">
                <p className="mb-2.5 text-xs font-medium uppercase tracking-widest text-wine/65">
                  Connect with us
                </p>
                <SocialLinks settings={s} variant="light" />
              </div>
            )}
          </div>

          {s.mapEmbed && (
            <iframe title="office map" src={s.mapEmbed} className="h-64 w-full rounded-2xl border-0 shadow-card" loading="lazy" />
          )}
        </div>
      </div>
    </div>
  );
}
