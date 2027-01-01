import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CheckCircle2, Clock, Loader2, Mail, MessageCircle, Phone, Send, ShieldCheck, Sparkles } from 'lucide-react';
import api from '../api/axios';
import GoogleFormEmbed, { isValidGoogleFormUrl } from '../components/GoogleFormEmbed';
import { useCustomer } from '../context/CustomerContext';
import { useSettings } from '../context/SettingsContext';
import { buildWhatsAppHref, validateContactFields } from '../utils/formValidation';

const BENEFITS = [
  '100% free venue & vendor shortlisting for couples',
  'Verified Rajasthan palaces, forts, and heritage resorts',
  'Room block, per-plate, and full-buyout estimates within 24 hours',
  'Human guidance from our Jaipur wedding planning desk',
];

const BUDGET_OPTIONS = [
  'Boutique (₹18L – ₹32L)',
  'Premium Heritage (₹35L – ₹65L)',
  'Royal Palace (₹75L – ₹1.8Cr+)',
  'Flexible / Custom Budget',
];

export default function GetQuote() {
  const { profile, saveProfile } = useCustomer();
  const s = useSettings() || {};
  const [params] = useSearchParams();
  const [cities, setCities] = useState([]);
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errors, setErrors] = useState({});

  const initialVenue = params.get('venue') || '';
  const initialTier = params.get('tier') || '';
  const initialCity = params.get('city') || '';
  const initialGuests = params.get('guests') || '';
  const initialBudget = params.get('budget') || (initialTier ? `${initialTier}` : '');

  const [form, setForm] = useState({
    name: profile?.name || '',
    phone: profile?.phone || '',
    email: profile?.email || '',
    city: initialCity,
    month: '',
    guests: initialGuests,
    budget: initialBudget,
    message: initialVenue ? `Interested in getting a quote for ${initialVenue}.` : '',
  });

  useEffect(() => {
    if (!profile) return;
    setForm((prev) => ({
      ...prev,
      name: prev.name || profile.name || '',
      phone: prev.phone || profile.phone || '',
      email: prev.email || profile.email || '',
    }));
  }, [profile]);

  useEffect(() => {
    api.get('/cities').then((r) => setCities(r.data || [])).catch(() => {});
  }, []);

  const waHref = buildWhatsAppHref(
    s.whatsapp || 'https://wa.me/919876543210',
    `Hi Palace Vows, I would like a free wedding quote${initialVenue ? ` for ${initialVenue}` : ''}.`
  );
  const useGoogleForm = s.quoteFormMode === 'google' && isValidGoogleFormUrl(s.googleFormUrl);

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
        kind: 'consultation',
        targetName: initialVenue || (initialTier ? `${initialTier} Quote` : 'Free Wedding Quote'),
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        city: form.city.trim(),
        month: form.month.trim(),
        guests: form.guests ? Number(form.guests) : undefined,
        budget: form.budget.trim(),
        message: form.message.trim(),
      });
      toast.success('Quote request received! Our Jaipur desk will reply within 24 hours.');
      saveProfile({ name: form.name.trim(), phone: form.phone.trim(), email: form.email.trim() });
      setSubmitted(true);
      setForm((prev) => ({ ...prev, month: '', guests: '', message: '' }));
    } catch (err) {
      if (err.response?.data?.errors) setErrors(err.response.data.errors);
      toast.error(err.response?.data?.message || 'Could not submit quote request');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <Helmet>
        <title>Get Free Quote · Palace Vows</title>
        <meta
          name="description"
          content="Request a free custom wedding venue quote in Rajasthan from Palace Vows within 24 hours."
        />
      </Helmet>

      <section className="bg-wine py-14 text-cream">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <p className="text-xs uppercase tracking-[0.35em] text-gold">FREE FOR COUPLES</p>
          <h1 className="mt-3 font-playfair text-4xl md:text-5xl">Get Your Custom Wedding Quote</h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-cream/85 md:text-base">
            Share your dates, guest count, and preferred Rajasthan city. Receive verified venue availability and
            transparent pricing from our Jaipur desk within 24 hours.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-10 lg:grid-cols-[1.25fr_0.75fr]">
          {useGoogleForm ? (
            <GoogleFormEmbed url={s.googleFormUrl} title={s.googleFormTitle} />
          ) : (
            <div className="rounded-3xl bg-white p-6 shadow-card sm:p-8">
              <h2 className="font-playfair text-2xl text-maroon">Quick Quote Request</h2>
              <p className="mt-1 text-sm text-wine/70">
                {initialVenue
                  ? `Tailored quote request for ${initialVenue}`
                  : 'Tell us what you are imagining — we will shortlist matching palaces and hotels.'}
              </p>

              {submitted ? (
                <div className="mt-6 rounded-2xl border border-gold/40 bg-blush p-6 text-center">
                  <Sparkles className="mx-auto text-gold" size={32} />
                  <h3 className="mt-3 font-playfair text-2xl text-maroon">Thank you, {form.name || 'friend'}!</h3>
                  <p className="mt-2 text-sm text-wine/80">
                    Your request has been saved with our Jaipur planning desk. Expect curated venue options within 24 hours.
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-3">
                    <button type="button" onClick={() => setSubmitted(false)} className="btn-outline text-xs">
                      Send another request
                    </button>
                    <Link to="/venues" className="btn-primary text-xs">
                      Browse Venues
                    </Link>
                  </div>
                </div>
              ) : (
                <form noValidate onSubmit={onSubmit} className="mt-6 grid gap-4 sm:grid-cols-2">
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
                    <label className="mb-1 block text-xs font-medium text-wine/75">Wedding Month / Dates</label>
                    <input
                      placeholder="e.g. November 2026"
                      value={form.month}
                      onChange={(e) => setForm({ ...form, month: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-wine/75">Estimated Guests</label>
                    <input
                      type="number"
                      min="1"
                      placeholder="e.g. 200"
                      value={form.guests}
                      onChange={(e) => setForm({ ...form, guests: e.target.value })}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-wine/75">Budget Range</label>
                    <select value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })}>
                      <option value="">Select estimated budget</option>
                      {initialBudget && !BUDGET_OPTIONS.includes(initialBudget) && (
                        <option value={initialBudget}>{initialBudget}</option>
                      )}
                      {BUDGET_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-wine/75">Venue Preferences &amp; Notes</label>
                    <textarea
                      rows={3}
                      placeholder="Palace courtyard, lakeside pheras, number of nights, room count..."
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <button type="submit" disabled={busy} className="btn-gold w-full py-3">
                      {busy ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                      {busy ? 'Submitting…' : 'Get Free Quote'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          <aside className="space-y-6">
            <div className="rounded-3xl border border-gold/30 bg-blush p-6 shadow-card">
              <h3 className="font-playfair text-2xl text-maroon">Why plan with Palace Vows</h3>
              <ul className="mt-4 space-y-3">
                {BENEFITS.map((b) => (
                  <li key={b} className="flex items-start gap-2.5 text-sm text-wine/85">
                    <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-gold" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 flex items-center gap-2 rounded-2xl bg-white/80 px-4 py-3 text-xs font-medium text-maroon">
                <Clock size={15} className="text-gold" />
                <span>Average desk response: under 24 hours</span>
              </div>
            </div>

            <div className="rounded-3xl bg-wine p-6 text-cream shadow-card">
              <div className="flex items-center gap-2 text-gold">
                <ShieldCheck size={18} />
                <span className="text-xs uppercase tracking-[0.2em]">Direct Concierge</span>
              </div>
              <p className="mt-3 text-sm text-cream/85">Prefer talking directly with a Rajasthan venue specialist?</p>
              <div className="mt-4 space-y-2 text-sm">
                <p className="flex items-center gap-2">
                  <Phone size={15} className="text-gold" /> {s.phone || '+91 141 000 0000'}
                </p>
                <p className="flex items-center gap-2">
                  <Mail size={15} className="text-gold" /> {s.email || 'hello@palacevows.com'}
                </p>
              </div>
              <a
                href={waHref}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1ebe5d]"
              >
                <MessageCircle size={17} /> Chat on WhatsApp
              </a>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
