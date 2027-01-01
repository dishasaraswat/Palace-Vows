import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { mediaUrl, onImgError } from '../../api/axios';
import Spinner from '../../components/Spinner';
import { DEFAULT_CALCULATOR_RATES } from '../../utils/budgetCalculator';
import { isValidHttpUrl, isValidWhatsAppValue } from '../../utils/formValidation';

const DEFAULT_TIERS = [
  {
    name: 'Boutique',
    guests: '80 – 150 Guests',
    nights: '2 Nights / 3 Days',
    range: '₹18L – ₹32L',
    description: 'Intimate heritage havelis and garden resorts with warm family hospitality.',
  },
  {
    name: 'Premium Heritage',
    guests: '150 – 300 Guests',
    nights: '2 – 3 Nights',
    range: '₹35L – ₹65L',
    description: 'Sandstone courtyards, pool lawns, and full-buyout heritage hotels across Rajasthan.',
  },
  {
    name: 'Royal Palace',
    guests: '250 – 600+ Guests',
    nights: '3 Nights / 4 Days',
    range: '₹75L – ₹1.8Cr+',
    description: 'Iconic lakeside palaces and grand forts built for multi-ceremony royal celebrations.',
  },
];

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
  quoteFormMode: 'builtin',
  happyCouples: 450,
  budgetTiers: DEFAULT_TIERS,
  budgetCalculatorRatesText: JSON.stringify(DEFAULT_CALCULATOR_RATES, null, 2),
  heroSlides: [],
};

export default function SettingsAdmin() {
  const [form, setForm] = useState(empty);
  const [venues, setVenues] = useState([]);
  const [uploadingIdx, setUploadingIdx] = useState(-1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [r, vRes] = await Promise.all([
        api.get('/settings'),
        api.get('/venues/admin', { params: { limit: 150 } }).catch(() => ({ data: { items: [] } })),
      ]);
      const d = r.data || {};
      setVenues(vRes.data?.items || []);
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
        quoteFormMode: d.quoteFormMode === 'google' ? 'google' : 'builtin',
        happyCouples: d.happyCouples ?? 450,
        budgetTiers: Array.isArray(d.budgetTiers) && d.budgetTiers.length > 0 ? d.budgetTiers : DEFAULT_TIERS,
        budgetCalculatorRatesText: JSON.stringify(
          d.budgetCalculatorRates && d.budgetCalculatorRates.tiers ? d.budgetCalculatorRates : DEFAULT_CALCULATOR_RATES,
          null,
          2
        ),
        heroSlides: Array.isArray(d.heroSlides)
          ? d.heroSlides.map((sl) => ({
              venueId: sl.venueId || '',
              venueSlug: sl.venueSlug || '',
              imageUrl: sl.imageUrl || '',
              title: sl.title || '',
              city: sl.city || '',
              caption: sl.caption || '',
            }))
          : [],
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
      if (val && !isValidHttpUrl(val)) {
        toast.error(`${label} must be a valid http:// or https:// URL`);
        return;
      }
    }
    const rawWa = form.whatsapp.trim();
    if (rawWa && !isValidWhatsAppValue(rawWa)) {
      toast.error('WhatsApp must be a valid https://wa.me/<number> URL or 10-15 digit phone number');
      return;
    }
    const gForm = form.googleFormUrl.trim();
    if (gForm && !/^https:\/\/docs\.google\.com\/forms(\/|$)/i.test(gForm)) {
      toast.error('Google Form URL must start with https://docs.google.com/forms');
      return;
    }

    let parsedCalcRates;
    try {
      parsedCalcRates = JSON.parse(form.budgetCalculatorRatesText);
      if (!parsedCalcRates || typeof parsedCalcRates !== 'object' || !parsedCalcRates.tiers) {
        toast.error('Budget Calculator Rates JSON must contain a "tiers" object');
        return;
      }
      const buf = Number(parsedCalcRates.bufferPercent);
      if (Number.isNaN(buf) || buf < 0 || buf > 50) {
        toast.error('Budget Calculator bufferPercent must be between 0 and 50');
        return;
      }
    } catch {
      toast.error('Budget Calculator Rates must be valid JSON');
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
        quoteFormMode: form.quoteFormMode === 'google' ? 'google' : 'builtin',
        happyCouples: Number(form.happyCouples) || 450,
        budgetTiers: form.budgetTiers.map((t) => ({
          name: String(t.name || '').trim(),
          guests: String(t.guests || '').trim(),
          nights: String(t.nights || '').trim(),
          range: String(t.range || '').trim(),
          description: String(t.description || '').trim(),
        })),
        budgetCalculatorRates: parsedCalcRates,
        heroSlides: form.heroSlides
          .slice(0, 5)
          .filter((sl) => sl.venueId || (sl.imageUrl && sl.imageUrl.trim()))
          .map((sl) => ({
            venueId: sl.venueId || undefined,
            venueSlug: (sl.venueSlug || '').trim(),
            imageUrl: (sl.imageUrl || '').trim(),
            title: (sl.title || '').trim(),
            city: (sl.city || '').trim(),
            caption: (sl.caption || '').trim(),
          })),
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
        quoteFormMode: d.quoteFormMode === 'google' ? 'google' : 'builtin',
        happyCouples: d.happyCouples ?? 450,
        budgetTiers: Array.isArray(d.budgetTiers) && d.budgetTiers.length > 0 ? d.budgetTiers : DEFAULT_TIERS,
        budgetCalculatorRatesText: JSON.stringify(
          d.budgetCalculatorRates && d.budgetCalculatorRates.tiers ? d.budgetCalculatorRates : parsedCalcRates,
          null,
          2
        ),
        heroSlides: Array.isArray(d.heroSlides)
          ? d.heroSlides.map((sl) => ({
              venueId: sl.venueId || '',
              venueSlug: sl.venueSlug || '',
              imageUrl: sl.imageUrl || '',
              title: sl.title || '',
              city: sl.city || '',
              caption: sl.caption || '',
            }))
          : [],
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
            placeholder="hello@palacevows.com"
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

        <div className="space-y-3 rounded-2xl border border-gold/30 bg-blush/40 p-4">
          <div>
            <h2 className="font-playfair text-lg text-maroon">Social Media &amp; WhatsApp Links</h2>
            <p className="text-xs text-wine/70">
              Shown in Footer, Contact page, and About Us page. Leave a field blank to hide that icon.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-wine/70">
                WhatsApp Link (wa.me format or country-code digits)
              </label>
              <input
                placeholder="https://wa.me/919876543210"
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-wine/70">Instagram URL</label>
              <input
                type="url"
                placeholder="https://instagram.com/palacevows"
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
                placeholder="https://facebook.com/palacevows"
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
                placeholder="https://youtube.com/@palacevows"
                value={form.socials.youtube}
                onChange={(e) =>
                  setForm({ ...form, socials: { ...form.socials, youtube: e.target.value } })
                }
              />
            </div>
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
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-medium text-wine/70">Quote form type</label>
            <select
              value={form.quoteFormMode}
              onChange={(e) => setForm({ ...form, quoteFormMode: e.target.value })}
            >
              <option value="builtin">Built-in Quote Form (saves to Admin Enquiries)</option>
              <option value="google">Google Form (saves to Google Sheet)</option>
            </select>
            <p className="mt-1 text-xs text-wine/65">
              Choose how /get-quote collects submissions: Google Form responses go to your linked Google Sheet, while
              the built-in form saves directly to Admin Enquiries. If Google Form is chosen without a valid URL,
              /get-quote automatically falls back to the built-in form.
            </p>
          </div>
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

        <div className="border-t border-blush pt-4">
          <label className="mb-1 block text-xs font-medium text-wine/70">Happy Couples Counter (Home Stats Strip)</label>
          <input
            type="number"
            min="0"
            className="max-w-xs"
            value={form.happyCouples}
            onChange={(e) => setForm({ ...form, happyCouples: e.target.value })}
          />
        </div>

        <div className="space-y-4 border-t border-blush pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-playfair text-xl text-maroon">Budget Guide Tiers</h2>
              <p className="text-xs text-wine/70">Displayed on the Home page &quot;What a Rajasthan wedding costs&quot; section.</p>
            </div>
            <button
              type="button"
              className="btn-outline px-3 py-1.5 text-xs"
              onClick={() => setForm({ ...form, budgetTiers: DEFAULT_TIERS })}
            >
              Reset defaults
            </button>
          </div>

          <div className="grid gap-4">
            {form.budgetTiers.map((tier, idx) => (
              <div key={idx} className="grid gap-3 rounded-2xl border border-blush bg-cream/60 p-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs text-wine/70">Tier Name</label>
                  <input
                    value={tier.name}
                    onChange={(e) => {
                      const next = [...form.budgetTiers];
                      next[idx] = { ...next[idx], name: e.target.value };
                      setForm({ ...form, budgetTiers: next });
                    }}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-wine/70">Indicative Range</label>
                  <input
                    value={tier.range}
                    onChange={(e) => {
                      const next = [...form.budgetTiers];
                      next[idx] = { ...next[idx], range: e.target.value };
                      setForm({ ...form, budgetTiers: next });
                    }}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-wine/70">Guests</label>
                  <input
                    value={tier.guests}
                    onChange={(e) => {
                      const next = [...form.budgetTiers];
                      next[idx] = { ...next[idx], guests: e.target.value };
                      setForm({ ...form, budgetTiers: next });
                    }}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-wine/70">Nights</label>
                  <input
                    value={tier.nights}
                    onChange={(e) => {
                      const next = [...form.budgetTiers];
                      next[idx] = { ...next[idx], nights: e.target.value };
                      setForm({ ...form, budgetTiers: next });
                    }}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs text-wine/70">Short Description</label>
                  <input
                    value={tier.description}
                    onChange={(e) => {
                      const next = [...form.budgetTiers];
                      next[idx] = { ...next[idx], description: e.target.value };
                      setForm({ ...form, budgetTiers: next });
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3 border-t border-blush pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-playfair text-xl text-maroon">Budget Calculator Rates</h2>
              <p className="text-xs text-wine/70">
                JSON controlling per-tier plate/function/stay rates, city multipliers, Hotel vs Royal Heritage
                multipliers, and buffer %.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                className="btn-outline px-3 py-1.5 text-xs"
                onClick={() => {
                  try {
                    const obj = JSON.parse(form.budgetCalculatorRatesText);
                    setForm({ ...form, budgetCalculatorRatesText: JSON.stringify(obj, null, 2) });
                    toast.success('JSON formatted');
                  } catch {
                    toast.error('Invalid JSON — fix syntax before formatting');
                  }
                }}
              >
                Format JSON
              </button>
              <button
                type="button"
                className="btn-outline px-3 py-1.5 text-xs"
                onClick={() =>
                  setForm({
                    ...form,
                    budgetCalculatorRatesText: JSON.stringify(DEFAULT_CALCULATOR_RATES, null, 2),
                  })
                }
              >
                Reset default rates
              </button>
            </div>
          </div>
          <textarea
            rows={14}
            spellCheck={false}
            className="font-mono text-xs leading-relaxed"
            value={form.budgetCalculatorRatesText}
            onChange={(e) => setForm({ ...form, budgetCalculatorRatesText: e.target.value })}
          />
        </div>

        <div className="space-y-4 border-t border-blush pt-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-playfair text-xl text-maroon">Hero slides</h2>
              <p className="text-xs text-wine/70">
                Optional override (up to 5 slides). Leave empty to auto-select featured Royal Heritage venues from DB.
              </p>
            </div>
            <div className="flex gap-2">
              {form.heroSlides.length > 0 && (
                <button
                  type="button"
                  className="btn-outline px-3 py-1.5 text-xs"
                  onClick={() => setForm({ ...form, heroSlides: [] })}
                >
                  Clear all (auto)
                </button>
              )}
              {form.heroSlides.length < 5 && (
                <button
                  type="button"
                  className="btn-outline px-3 py-1.5 text-xs"
                  onClick={() =>
                    setForm({
                      ...form,
                      heroSlides: [
                        ...form.heroSlides,
                        { venueId: '', venueSlug: '', imageUrl: '', title: '', city: '', caption: '' },
                      ],
                    })
                  }
                >
                  + Add slide
                </button>
              )}
            </div>
          </div>

          {form.heroSlides.length === 0 ? (
            <p className="rounded-2xl bg-cream/70 p-4 text-xs text-wine/70">
              Using automatic selection from active featured Royal Heritage venues in the database.
            </p>
          ) : (
            <div className="space-y-4">
              {form.heroSlides.map((sl, idx) => (
                <div key={idx} className="grid gap-3 rounded-2xl border border-blush bg-cream/60 p-4 sm:grid-cols-2">
                  <div className="flex items-center justify-between sm:col-span-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-maroon">
                      Slide {idx + 1}
                    </span>
                    <button
                      type="button"
                      className="text-xs text-wine hover:text-maroon hover:underline"
                      onClick={() =>
                        setForm({
                          ...form,
                          heroSlides: form.heroSlides.filter((_, i) => i !== idx),
                        })
                      }
                    >
                      Remove
                    </button>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs text-wine/70">Pick a Venue (optional)</label>
                    <select
                      value={sl.venueId}
                      onChange={(e) => {
                        const chosen = venues.find((v) => v._id === e.target.value);
                        const next = [...form.heroSlides];
                        next[idx] = chosen
                          ? {
                              ...next[idx],
                              venueId: chosen._id,
                              venueSlug: chosen.slug,
                              imageUrl: chosen.images?.[0]?.url || next[idx].imageUrl,
                              title: chosen.name,
                              city: chosen.city,
                            }
                          : { ...next[idx], venueId: '', venueSlug: '' };
                        setForm({ ...form, heroSlides: next });
                      }}
                    >
                      <option value="">-- Custom image / caption --</option>
                      {venues.map((v) => (
                        <option key={v._id} value={v._id}>
                          {v.name} ({v.city})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-wine/70">Image URL</label>
                    <input
                      placeholder="https://res.cloudinary.com/..."
                      value={sl.imageUrl}
                      onChange={(e) => {
                        const next = [...form.heroSlides];
                        next[idx] = { ...next[idx], imageUrl: e.target.value };
                        setForm({ ...form, heroSlides: next });
                      }}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-wine/70">Or upload image</label>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={uploadingIdx === idx}
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        setUploadingIdx(idx);
                        try {
                          const fd = new FormData();
                          fd.append('image', file);
                          const up = await api.post('/upload', fd);
                          const next = [...form.heroSlides];
                          next[idx] = { ...next[idx], imageUrl: up.data?.url || '' };
                          setForm({ ...form, heroSlides: next });
                          toast.success('Slide image uploaded');
                        } catch (err) {
                          toast.error(err.response?.data?.message || 'Upload failed');
                        } finally {
                          setUploadingIdx(-1);
                        }
                      }}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-wine/70">Title / Venue Name</label>
                    <input
                      placeholder="e.g. Samode Palace"
                      value={sl.title}
                      onChange={(e) => {
                        const next = [...form.heroSlides];
                        next[idx] = { ...next[idx], title: e.target.value };
                        setForm({ ...form, heroSlides: next });
                      }}
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs text-wine/70">City</label>
                    <input
                      placeholder="e.g. Jaipur"
                      value={sl.city}
                      onChange={(e) => {
                        const next = [...form.heroSlides];
                        next[idx] = { ...next[idx], city: e.target.value };
                        setForm({ ...form, heroSlides: next });
                      }}
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs text-wine/70">Caption override (optional)</label>
                    <input
                      placeholder="Optional caption text"
                      value={sl.caption}
                      onChange={(e) => {
                        const next = [...form.heroSlides];
                        next[idx] = { ...next[idx], caption: e.target.value };
                        setForm({ ...form, heroSlides: next });
                      }}
                    />
                  </div>

                  {sl.imageUrl && (
                    <div className="sm:col-span-2">
                      <img
                        src={mediaUrl(sl.imageUrl)}
                        alt={sl.title || `Slide ${idx + 1}`}
                        onError={onImgError}
                        className="h-24 w-44 rounded-xl object-cover"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <button className="btn-primary w-fit" disabled={saving}>
          {saving ? 'Saving…' : 'Save settings'}
        </button>
      </form>
    </div>
  );
}
