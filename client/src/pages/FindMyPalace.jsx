import { useCallback, useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Calendar,
  Castle,
  CheckCircle2,
  Compass,
  Crown,
  GitCompare,
  HeartHandshake,
  MapPin,
  RotateCcw,
  Share2,
  Sparkles,
  Users,
} from 'lucide-react';
import api, { mediaUrl, onImgError } from '../api/axios';
import EmptyState from '../components/EmptyState';
import Spinner from '../components/Spinner';
import { useCompare } from '../context/CompareContext';
import { useCustomer } from '../context/CustomerContext';

const STEP_LABELS = ['1. City', '2. Guests', '3. Budget', '4. Style', '5. Must-haves', '6. Month'];

const GUEST_OPTIONS = [
  { key: 'intimate', label: 'Intimate (Up to 150)', desc: 'Close family courtyard celebration', min: 1, max: 150 },
  { key: 'classic', label: 'Classic (150 – 300)', desc: 'Balanced 2–3 day palace gathering', min: 150, max: 300 },
  { key: 'grand', label: 'Grand (300 – 500)', desc: 'Large lawns and multiple function venues', min: 300, max: 500 },
  { key: 'royal', label: 'Royal (500+ Guests)', desc: 'Full-property royal wedding celebration', min: 500, max: 2000 },
];

const BUDGET_OPTIONS = [
  { key: 'up-to-15l', label: 'Up to ₹15 Lakhs', desc: 'Boutique city hotels & garden resorts', maxPrice: 1500000 },
  { key: '15l-30l', label: '₹15L – ₹30 Lakhs', desc: 'Heritage havelis & mid-size buyouts', maxPrice: 3000000 },
  { key: '30l-60l', label: '₹30L – ₹60 Lakhs', desc: 'Forts & courtyard luxury properties', maxPrice: 6000000 },
  { key: '60l-plus', label: '₹60 Lakhs+ / Flexible', desc: 'Iconic palaces & custom royal buyouts', maxPrice: 'Infinity' },
];

const STYLE_OPTIONS = [
  {
    value: 'hotel',
    label: 'Hotel',
    desc: 'Contemporary hospitality, grand ballrooms & effortless room blocks',
    icon: Building2,
  },
  {
    value: 'fort-heritage-resort',
    label: 'Royal Heritage',
    desc: 'Historic palaces, sandstone forts & courtyard architecture',
    icon: Castle,
  },
  {
    value: '',
    label: 'Either',
    desc: 'Show the top matching Hotels and Royal Heritage venues together',
    icon: Compass,
  },
];

const AMENITY_OPTIONS = [
  'Banquet lawn',
  'Indoor hall',
  'Poolside venue',
  'In-house catering',
  'Parking',
  'Guest rooms',
  'Valet',
  'Mandap setup',
  'DJ permission',
  'Bridal suite',
];

const MONTH_PRESETS = [
  'Oct – Dec 2026',
  'Jan – Mar 2027',
  'Apr – Sep 2027',
  'Oct – Dec 2027',
  'Flexible Dates',
];

function ResultCard({ item, rank, guestOpt, budgetOpt, monthVal }) {
  const { venue, matchPercent, reasons = [] } = item;
  const { has, toggle, add } = useCompare();
  const images = Array.isArray(venue.images) && venue.images.length > 0 ? venue.images : [{ url: '' }];
  const [activePhoto, setActivePhoto] = useState(0);

  const compared = has(venue._id);
  const safePhoto = activePhoto < images.length ? activePhoto : 0;
  const quoteHref = `/get-quote?venue=${encodeURIComponent(venue.name)}&city=${encodeURIComponent(
    venue.city || ''
  )}&guests=${guestOpt?.max || ''}&budget=${encodeURIComponent(budgetOpt?.label || '')}${
    monthVal ? `&month=${encodeURIComponent(monthVal)}` : ''
  }`;

  return (
    <article className="flex flex-col overflow-hidden rounded-3xl border border-gold/30 bg-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      {/* Gallery strip */}
      <div className="bg-blush/50 p-2 pb-1.5">
        <div className="relative h-52 overflow-hidden rounded-2xl">
          <img
            src={mediaUrl(images[safePhoto]?.url, 800)}
            alt={venue.name}
            loading="lazy"
            onError={onImgError}
            className="h-full w-full object-cover transition duration-300"
          />
          <span className="absolute left-3 top-3 rounded-full bg-wine/95 px-3 py-1 text-xs font-semibold text-[#E2C275] shadow">
            #{rank} Match
          </span>
          <span className="absolute right-3 top-3 rounded-full bg-gradient-to-r from-[#C9A24B] to-[#E2C275] px-3 py-1 text-xs font-bold text-wine shadow">
            {matchPercent}% Match
          </span>
        </div>

        {images.length > 1 && (
          <div className="mt-1.5 flex gap-1.5 overflow-x-auto pb-0.5">
            {images.slice(0, 5).map((img, i) => (
              <button
                key={img._id || i}
                type="button"
                onClick={() => setActivePhoto(i)}
                aria-label={`Preview photo ${i + 1} for ${venue.name}`}
                className={`h-11 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                  safePhoto === i ? 'border-gold opacity-100' : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <img
                  src={mediaUrl(img.url, 300)}
                  alt=""
                  loading="lazy"
                  onError={onImgError}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <Link
          to={`/venues/${venue.slug}`}
          className="font-playfair text-2xl font-semibold text-maroon hover:underline"
        >
          {venue.name}
        </Link>

        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-wine/75">
          <span className="inline-flex items-center gap-1 font-medium">
            <MapPin size={13} className="text-gold" /> {venue.city}
          </span>
          <span className="inline-flex items-center gap-1">
            <Users size={13} className="text-gold" /> {venue.capacityMin}–{venue.capacityMax} guests
          </span>
          <span className="inline-flex items-center gap-1">
            <Building2 size={13} className="text-gold" /> {venue.rooms} rooms
          </span>
        </div>

        {reasons.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {reasons.slice(0, 3).map((r) => (
              <span
                key={r}
                className="inline-flex items-center gap-1 rounded-full border border-gold/30 bg-blush px-2.5 py-0.5 text-[11px] font-medium text-maroon"
              >
                <CheckCircle2 size={11} className="text-gold" /> {r}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto space-y-2 pt-5">
          <Link to={quoteHref} className="btn-gold w-full justify-center py-2.5 text-xs">
            <Sparkles size={14} /> Request Price
          </Link>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => (compared ? toggle(venue._id) : add(venue._id))}
              className={`btn-outline flex-1 justify-center py-2 text-xs ${
                compared ? 'bg-maroon text-cream hover:bg-wine' : ''
              }`}
            >
              <GitCompare size={13} /> {compared ? 'In Compare ✓' : 'Add to compare'}
            </button>
            <Link to={`/venues/${venue.slug}`} className="btn-outline flex-1 justify-center py-2 text-xs">
              View venue
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function FindMyPalace() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { openJourney } = useCustomer();
  const [cities, setCities] = useState([]);

  const initialRun = searchParams.get('run') === '1';
  const initialCity = searchParams.get('city') || '';
  const initialGuestKey = searchParams.get('guests') || 'classic';
  const initialBudgetKey = searchParams.get('budget') || '15l-30l';
  const initialType = searchParams.get('type') || '';
  const initialAmenities = (searchParams.get('amenities') || '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
  const initialMonth = searchParams.get('month') || '';

  const [step, setStep] = useState(1);
  const [done, setDone] = useState(initialRun);
  const [city, setCity] = useState(initialCity);
  const [guestKey, setGuestKey] = useState(
    GUEST_OPTIONS.some((g) => g.key === initialGuestKey) ? initialGuestKey : 'classic'
  );
  const [budgetKey, setBudgetKey] = useState(
    BUDGET_OPTIONS.some((b) => b.key === initialBudgetKey) ? initialBudgetKey : '15l-30l'
  );
  const [venueType, setVenueType] = useState(initialType);
  const [amenities, setAmenities] = useState(initialAmenities);
  const [month, setMonth] = useState(initialMonth);

  const [matches, setMatches] = useState([]);
  const [fallbackUsed, setFallbackUsed] = useState(false);
  const [emptyDb, setEmptyDb] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const guestOpt = useMemo(
    () => GUEST_OPTIONS.find((g) => g.key === guestKey) || GUEST_OPTIONS[1],
    [guestKey]
  );
  const budgetOpt = useMemo(
    () => BUDGET_OPTIONS.find((b) => b.key === budgetKey) || BUDGET_OPTIONS[1],
    [budgetKey]
  );

  useEffect(() => {
    api
      .get('/cities')
      .then((r) => setCities(Array.isArray(r.data) ? r.data : []))
      .catch(() => {});
  }, []);

  const runMatch = useCallback(async (opts) => {
    setLoading(true);
    setError('');
    setDone(true);
    try {
      const params = {
        city: opts.city || undefined,
        guestsMin: opts.guestOpt.min,
        guestsMax: opts.guestOpt.max,
        budgetMax: opts.budgetOpt.maxPrice,
        type: opts.venueType || undefined,
        amenities: opts.amenities.length ? opts.amenities.join(',') : undefined,
        month: opts.month || undefined,
      };
      const r = await api.get('/venues/match', { params });
      setMatches(Array.isArray(r.data?.matches) ? r.data.matches : []);
      setFallbackUsed(!!r.data?.fallbackUsed);
      setEmptyDb(!!r.data?.emptyDb);
    } catch {
      setError('Could not load venue matches right now.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialRun) {
      runMatch({
        city: initialCity,
        guestOpt: GUEST_OPTIONS.find((g) => g.key === initialGuestKey) || GUEST_OPTIONS[1],
        budgetOpt: BUDGET_OPTIONS.find((b) => b.key === initialBudgetKey) || BUDGET_OPTIONS[1],
        venueType: initialType,
        amenities: initialAmenities,
        month: initialMonth,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submitWizard = () => {
    const nextParams = new URLSearchParams({
      run: '1',
      city,
      guests: guestKey,
      budget: budgetKey,
      type: venueType,
      amenities: amenities.join(','),
      month: month.trim(),
    });
    setSearchParams(nextParams, { replace: false });
    runMatch({ city, guestOpt, budgetOpt, venueType, amenities, month });
  };

  const startOver = () => {
    setStep(1);
    setDone(false);
    setCity('');
    setGuestKey('classic');
    setBudgetKey('15l-30l');
    setVenueType('');
    setAmenities([]);
    setMonth('');
    setMatches([]);
    setFallbackUsed(false);
    setError('');
    setSearchParams(new URLSearchParams(), { replace: true });
  };

  const toggleAmenity = (am) => {
    setAmenities((prev) => (prev.includes(am) ? prev.filter((x) => x !== am) : [...prev, am]));
  };

  const handleShareResults = async () => {
    const url = window.location.href;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'My Palace Vows Venue Matches',
          text: `Top 3 Rajasthan venue matches (${city || 'All Rajasthan'}, ${guestOpt.label})`,
          url,
        });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const ta = document.createElement('textarea');
        ta.value = url;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      toast.success('Shareable results link copied');
    } catch {
      toast.error('Could not copy results link');
    }
  };

  const helpMessage = [
    city ? `Preferred City: ${city}` : 'Preferred City: Any Rajasthan City',
    `Guests: ${guestOpt.label}`,
    `Budget: ${budgetOpt.label}`,
    `Style: ${STYLE_OPTIONS.find((s) => s.value === venueType)?.label || 'Either'}`,
    amenities.length ? `Must-haves: ${amenities.join(', ')}` : '',
    month ? `Target Dates: ${month}` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const teamQuoteHref = `/get-quote?city=${encodeURIComponent(city)}&guests=${guestOpt.max}&budget=${encodeURIComponent(
    budgetOpt.label
  )}`;

  const progressPercent = Math.round((step / 6) * 100);

  return (
    <div className="min-h-[calc(100vh-74px)] bg-cream">
      <Helmet>
        <title>Find My Palace · Three Venues in Sixty Seconds · Palace Vows</title>
        <meta
          name="description"
          content="Answer 6 guided steps to discover your top 3 Rajasthan wedding venues in sixty seconds."
        />
      </Helmet>

      {/* HERO BAND */}
      <section className="bg-wine py-10 text-cream">
        <div className="mx-auto max-w-5xl px-4 text-center">
          <p className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-maroon/60 px-4 py-1 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#E2C275]">
            <Compass size={13} /> THREE VENUES IN SIXTY SECONDS
          </p>
          <h1 className="mt-3 font-playfair text-3xl font-bold sm:text-5xl">Find My Palace</h1>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-cream/85">
            Share your preferred Rajasthan city, guest count, budget, style, and must-haves to unlock your top 3
            palace matches.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-10">
        {!done ? (
          <div className="rounded-3xl border border-gold/30 bg-white p-6 shadow-card sm:p-10">
            {/* Progress bar & step pills */}
            <div className="mb-8 space-y-4">
              <div className="flex items-center justify-between text-xs font-semibold text-wine/75">
                <span>Step {step} of 6</span>
                <span className="text-maroon">{progressPercent}% complete</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-blush">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#C9A24B] to-[#7B1E3A] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {STEP_LABELS.map((label, idx) => {
                  const sNum = idx + 1;
                  const active = step === sNum;
                  const completed = step > sNum;
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setStep(sNum)}
                      className={`rounded-full px-2 py-1.5 text-[11px] font-semibold transition ${
                        active
                          ? 'bg-maroon text-cream shadow-sm'
                          : completed
                            ? 'bg-gold/30 text-maroon'
                            : 'bg-blush text-wine/65 hover:bg-blush/80'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* STEP CONTENT */}
            <div key={step} className="min-h-[290px] transition-opacity duration-200">
              {step === 1 && (
                <div>
                  <h2 className="font-playfair text-2xl text-maroon sm:text-3xl">
                    Which Rajasthan destination city calls to you?
                  </h2>
                  <p className="mt-1 text-sm text-wine/70">
                    Choose a preferred city or search across all of Rajasthan.
                  </p>
                  <div className="mt-6 grid gap-3 sm:grid-cols-3 md:grid-cols-4">
                    <button
                      type="button"
                      onClick={() => setCity('')}
                      className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
                        city === ''
                          ? 'border-2 border-maroon bg-blush text-maroon shadow-sm'
                          : 'border-gold/35 bg-cream/40 hover:border-maroon/60 hover:bg-blush/40'
                      }`}
                    >
                      <Compass size={18} className="shrink-0 text-gold" />
                      <span className="text-sm font-semibold">Any City</span>
                    </button>
                    {cities.map((c) => {
                      const active = city === c.name;
                      return (
                        <button
                          key={c._id}
                          type="button"
                          onClick={() => setCity(c.name)}
                          className={`flex items-center gap-2.5 rounded-2xl border p-4 text-left transition ${
                            active
                              ? 'border-2 border-maroon bg-blush text-maroon shadow-sm'
                              : 'border-gold/35 bg-white hover:border-maroon/60 hover:bg-blush/40'
                          }`}
                        >
                          <MapPin size={16} className="shrink-0 text-gold" />
                          <span className="truncate text-sm font-semibold">{c.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <h2 className="font-playfair text-2xl text-maroon sm:text-3xl">
                    How many guests are you inviting?
                  </h2>
                  <p className="mt-1 text-sm text-wine/70">
                    We match courtyards, lawns, and room inventory to your gathering size.
                  </p>
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {GUEST_OPTIONS.map((opt) => {
                      const selected = guestKey === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => setGuestKey(opt.key)}
                          className={`flex items-start justify-between gap-3 rounded-2xl border p-5 text-left transition ${
                            selected
                              ? 'border-2 border-maroon bg-blush text-maroon shadow-sm'
                              : 'border-gold/35 bg-white hover:border-maroon/60 hover:bg-blush/35'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-maroon shadow-sm">
                              <Users size={18} className="text-gold" />
                            </span>
                            <div>
                              <p className="font-playfair text-lg font-semibold text-maroon">{opt.label}</p>
                              <p className="mt-0.5 text-xs text-wine/70">{opt.desc}</p>
                            </div>
                          </div>
                          {selected && <CheckCircle2 size={19} className="shrink-0 text-maroon" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <h2 className="font-playfair text-2xl text-maroon sm:text-3xl">
                    What is your indicative venue budget?
                  </h2>
                  <p className="mt-1 text-sm text-wine/70">
                    Estimated spend across rooms, lawns, and primary celebration hospitality.
                  </p>
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {BUDGET_OPTIONS.map((opt) => {
                      const selected = budgetKey === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => setBudgetKey(opt.key)}
                          className={`flex items-start justify-between gap-3 rounded-2xl border p-5 text-left transition ${
                            selected
                              ? 'border-2 border-maroon bg-blush text-maroon shadow-sm'
                              : 'border-gold/35 bg-white hover:border-maroon/60 hover:bg-blush/35'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-maroon shadow-sm">
                              <Crown size={18} className="text-gold" />
                            </span>
                            <div>
                              <p className="font-playfair text-lg font-semibold text-maroon">{opt.label}</p>
                              <p className="mt-0.5 text-xs text-wine/70">{opt.desc}</p>
                            </div>
                          </div>
                          {selected && <CheckCircle2 size={19} className="shrink-0 text-maroon" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 4 && (
                <div>
                  <h2 className="font-playfair text-2xl text-maroon sm:text-3xl">
                    Choose your venue style
                  </h2>
                  <p className="mt-1 text-sm text-wine/70">
                    Decide between sleek full-service hotels, royal heritage forts, or keep both open.
                  </p>
                  <div className="mt-6 grid gap-4">
                    {STYLE_OPTIONS.map((opt) => {
                      const Icon = opt.icon;
                      const selected = venueType === opt.value;
                      return (
                        <button
                          key={opt.label}
                          type="button"
                          onClick={() => setVenueType(opt.value)}
                          className={`flex items-center justify-between gap-4 rounded-2xl border p-5 text-left transition ${
                            selected
                              ? 'border-2 border-maroon bg-blush text-maroon shadow-sm'
                              : 'border-gold/35 bg-white hover:border-maroon/60 hover:bg-blush/35'
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-maroon shadow-sm">
                              <Icon size={22} className="text-gold" />
                            </span>
                            <div>
                              <p className="font-playfair text-xl font-semibold text-maroon">{opt.label}</p>
                              <p className="mt-0.5 text-xs text-wine/75">{opt.desc}</p>
                            </div>
                          </div>
                          {selected && <CheckCircle2 size={20} className="shrink-0 text-maroon" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 5 && (
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="font-playfair text-2xl text-maroon sm:text-3xl">
                        Any must-have spaces or amenities?
                      </h2>
                      <p className="mt-1 text-sm text-wine/70">
                        Select as many as you like (optional) — selected: {amenities.length}
                      </p>
                    </div>
                    {amenities.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setAmenities([])}
                        className="text-xs font-semibold text-maroon underline"
                      >
                        Clear all
                      </button>
                    )}
                  </div>
                  <div className="mt-6 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                    {AMENITY_OPTIONS.map((am) => {
                      const selected = amenities.includes(am);
                      return (
                        <button
                          key={am}
                          type="button"
                          onClick={() => toggleAmenity(am)}
                          className={`flex items-center justify-between gap-2 rounded-2xl border p-4 text-left text-sm font-semibold transition ${
                            selected
                              ? 'border-2 border-maroon bg-blush text-maroon shadow-sm'
                              : 'border-gold/35 bg-white text-wine hover:border-maroon/60'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2">
                            <Sparkles size={15} className="text-gold" /> {am}
                          </span>
                          {selected && <CheckCircle2 size={17} className="shrink-0 text-maroon" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {step === 6 && (
                <div>
                  <h2 className="font-playfair text-2xl text-maroon sm:text-3xl">
                    When are you planning to celebrate? <span className="text-base font-normal text-wine/65">(optional)</span>
                  </h2>
                  <p className="mt-1 text-sm text-wine/70">
                    Pick an approximate window or type a preferred wedding month/date.
                  </p>
                  <div className="mt-6 grid gap-3 sm:grid-cols-3">
                    {MONTH_PRESETS.map((m) => {
                      const selected = month === m;
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setMonth(selected ? '' : m)}
                          className={`flex items-center gap-3 rounded-2xl border p-4 text-left text-sm font-semibold transition ${
                            selected
                              ? 'border-2 border-maroon bg-blush text-maroon shadow-sm'
                              : 'border-gold/35 bg-white text-wine hover:border-maroon/60'
                          }`}
                        >
                          <Calendar size={16} className="shrink-0 text-gold" />
                          <span>{m}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div className="mt-5 max-w-md">
                    <label className="mb-1.5 block text-xs font-medium text-wine/75">
                      Or enter a specific date / month
                    </label>
                    <input
                      placeholder="e.g. 14–16 December 2026"
                      value={month}
                      onChange={(e) => setMonth(e.target.value)}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* WIZARD FOOTER NAV */}
            <div className="mt-8 flex items-center justify-between border-t border-blush pt-5">
              <button
                type="button"
                disabled={step === 1}
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                className="btn-outline disabled:opacity-40"
              >
                <ArrowLeft size={15} /> Back
              </button>

              {step < 6 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(6, s + 1))}
                  className="btn-primary"
                >
                  Next <ArrowRight size={15} />
                </button>
              ) : (
                <button type="button" onClick={submitWizard} className="btn-gold px-7 py-3 text-sm">
                  <Sparkles size={16} /> Show My 3 Matches
                </button>
              )}
            </div>
          </div>
        ) : (
          /* RESULTS SCREEN */
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-gold/30 bg-white p-6 shadow-card">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">YOUR CURATED SHORTLIST</p>
                <h2 className="mt-1 font-playfair text-3xl text-maroon">Top 3 Rajasthan Matches</h2>
                <p className="mt-1 text-xs text-wine/75 sm:text-sm">
                  {city || 'All Rajasthan'} · {guestOpt.label} · {budgetOpt.label} ·{' '}
                  {STYLE_OPTIONS.find((s) => s.value === venueType)?.label || 'Either'}
                  {amenities.length > 0 ? ` · ${amenities.join(', ')}` : ''}
                  {month ? ` · ${month}` : ''}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={handleShareResults} className="btn-outline text-xs">
                  <Share2 size={14} /> Share Results
                </button>
                <button type="button" onClick={startOver} className="btn-outline text-xs">
                  <RotateCcw size={14} /> Start over
                </button>
                <Link to={teamQuoteHref} className="btn-gold text-xs">
                  <HeartHandshake size={14} /> Get help from our team
                </Link>
              </div>
            </div>

            {fallbackUsed && matches.length > 0 && (
              <div className="rounded-2xl border border-gold/50 bg-blush px-5 py-3 text-sm text-maroon">
                No venue matched every selected criteria — here are the <strong>3 closest Rajasthan properties</strong>{' '}
                tailored to your celebration.
              </div>
            )}

            {error && (
              <div className="rounded-2xl border border-maroon/30 bg-white p-4 text-sm text-maroon">
                {error}
              </div>
            )}

            {loading ? (
              <Spinner label="Finding your top 3 palaces…" />
            ) : emptyDb || matches.length === 0 ? (
              <div className="space-y-4 rounded-3xl border border-gold/25 bg-white p-8 text-center shadow-card">
                <EmptyState
                  title="No venues available right now"
                  text="Browse all listed Rajasthan properties or message our Jaipur desk for bespoke options."
                />
                <div className="flex flex-wrap justify-center gap-3">
                  <button type="button" onClick={startOver} className="btn-outline">
                    Start over
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openJourney({
                        city,
                        month,
                        guests: guestOpt.max,
                        budget: budgetOpt.label,
                        message: helpMessage,
                      })
                    }
                    className="btn-gold"
                  >
                    Get help from our team
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="grid gap-6 md:grid-cols-3">
                  {matches.map((item, idx) => (
                    <ResultCard
                      key={item.venue?._id || idx}
                      item={item}
                      rank={idx + 1}
                      guestOpt={guestOpt}
                      budgetOpt={budgetOpt}
                      monthVal={month}
                    />
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-gold/30 bg-wine p-6 text-cream shadow-card">
                  <div>
                    <h3 className="font-playfair text-2xl text-[#E2C275]">Want a human planner to check dates?</h3>
                    <p className="mt-1 text-sm text-cream/85">
                      Our Jaipur concierge can check real-time availability and buyout quotes for these three venues.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        openJourney({
                          city,
                          month,
                          guests: guestOpt.max,
                          budget: budgetOpt.label,
                          targetName: matches.map((m) => m.venue?.name).filter(Boolean).join(', '),
                          message: helpMessage,
                        })
                      }
                      className="btn-gold"
                    >
                      <Sparkles size={15} /> Open Journey Concierge
                    </button>
                    <Link to={teamQuoteHref} className="btn-outline border-gold/60 text-cream hover:bg-maroon">
                      Go to Quote Page
                    </Link>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
