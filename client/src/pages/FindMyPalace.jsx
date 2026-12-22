import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  MapPin,
  RotateCcw,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import api from '../api/axios';
import EmptyState from '../components/EmptyState';
import LazyImage from '../components/LazyImage';
import Spinner from '../components/Spinner';

const GUEST_OPTIONS = [
  { label: 'Intimate (Up to 150)', min: 1, max: 150 },
  { label: 'Classic (150 – 300)', min: 150, max: 300 },
  { label: 'Grand (300 – 500)', min: 300, max: 500 },
  { label: 'Royal (500+ Guests)', min: 500, max: 2000 },
];

const BUDGET_OPTIONS = [
  { label: 'Up to ₹10 Lakhs', maxPrice: 1000000 },
  { label: '₹10L – ₹20 Lakhs', maxPrice: 2000000 },
  { label: '₹20L – ₹35 Lakhs', maxPrice: 3500000 },
  { label: '₹35 Lakhs+ / Flexible', maxPrice: Infinity },
];

const TYPE_OPTIONS = [
  { value: '', label: 'Any Style', desc: 'Show both grand city hotels and royal heritage properties' },
  { value: 'hotel', label: 'Grand City Hotel', desc: 'Spacious ballrooms, manicured lawns, and large room blocks' },
  {
    value: 'fort-heritage-resort',
    label: 'Royal Heritage / Fort / Resort',
    desc: 'Palaces, sandstone forts, and courtyards steeped in history',
  },
];

function scoreVenue(v, answers) {
  let score = 0;
  const reasons = [];

  if (answers.city && v.city?.toLowerCase() === answers.city.toLowerCase()) {
    score += 40;
    reasons.push(`Located in ${v.city}`);
  } else if (!answers.city) {
    score += 10;
  }

  if (answers.type) {
    if (v.type === answers.type) {
      score += 30;
      reasons.push(v.type === 'fort-heritage-resort' ? 'Royal Heritage' : 'City Hotel');
    }
  } else {
    score += 10;
  }

  if (answers.guests) {
    const capMin = Number(v.capacityMin || 0);
    const capMax = Number(v.capacityMax || 1000);
    if (capMax >= answers.guests.min && capMin <= answers.guests.max) {
      score += 20;
      reasons.push(`Fits ${capMin}–${capMax} guests`);
    }
  }

  if (answers.budget && Number.isFinite(answers.budget.maxPrice)) {
    const price = Number(v.priceStarting || 0);
    if (price > 0 && price <= answers.budget.maxPrice) {
      score += 20;
      reasons.push('Within budget');
    }
  } else if (answers.budget) {
    score += 10;
  }

  score += (Number(v.rating) || 4) + (v.featured ? 3 : 0);
  return { venue: v, score, reasons };
}

export default function FindMyPalace() {
  const [step, setStep] = useState(1);
  const [cities, setCities] = useState([]);
  const [answers, setAnswers] = useState({
    city: '',
    guests: GUEST_OPTIONS[1],
    budget: BUDGET_OPTIONS[1],
    type: '',
  });
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/cities')
      .then((r) => setCities(Array.isArray(r.data) ? r.data : []))
      .catch(() => {});
  }, []);

  const findMatches = async () => {
    setLoading(true);
    setError('');
    setDone(true);
    try {
      const [cityRes, allRes] = await Promise.all([
        answers.city ? api.get('/venues', { params: { city: answers.city, limit: 50 } }) : Promise.resolve(null),
        api.get('/venues', { params: { limit: 50, sort: 'popular' } }),
      ]);
      const poolMap = new Map();
      for (const v of [...(cityRes?.data?.items || []), ...(allRes?.data?.items || [])]) {
        if (v?._id && !poolMap.has(v._id)) poolMap.set(v._id, v);
      }
      const ranked = [...poolMap.values()]
        .map((v) => scoreVenue(v, answers))
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);
      setMatches(ranked);
    } catch {
      setError('Could not load matching venues right now.');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStep(1);
    setDone(false);
    setMatches([]);
    setError('');
  };

  return (
    <div>
      <Helmet>
        <title>Find My Palace · Palace Vows</title>
        <meta
          name="description"
          content="Answer 4 quick questions to discover the 3 best matching Rajasthan wedding palaces and hotels."
        />
      </Helmet>

      <section className="bg-wine py-12 text-cream">
        <div className="mx-auto max-w-5xl px-4 text-center">
          <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.35em] text-gold">
            <Compass size={14} /> 4-STEP QUICK FINDER
          </p>
          <h1 className="mt-2 font-playfair text-4xl md:text-5xl">Find My Palace</h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-cream/85">
            Tell us your city, guest count, budget, and celebration style to uncover your top 3 Rajasthan venue matches.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 py-12">
        {!done ? (
          <div className="rounded-3xl border border-gold/30 bg-white p-6 shadow-card sm:p-8">
            {/* Step progress */}
            <div className="mb-8 flex items-center justify-between gap-2">
              {['1. City', '2. Guests', '3. Budget', '4. Style'].map((label, idx) => {
                const sNum = idx + 1;
                const active = step === sNum;
                const completed = step > sNum;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setStep(sNum)}
                    className={`flex-1 rounded-full py-2 text-xs font-semibold transition ${
                      active
                        ? 'bg-maroon text-cream shadow-sm'
                        : completed
                          ? 'bg-gold/30 text-maroon'
                          : 'bg-blush text-wine/65'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            {step === 1 && (
              <div>
                <h2 className="font-playfair text-2xl text-maroon">Which Rajasthan city do you prefer?</h2>
                <p className="mt-1 text-sm text-wine/70">Choose a destination or let us search across all cities.</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-3 md:grid-cols-4">
                  <button
                    type="button"
                    onClick={() => setAnswers({ ...answers, city: '' })}
                    className={`rounded-2xl border p-4 text-left text-sm font-medium transition ${
                      answers.city === ''
                        ? 'border-2 border-maroon bg-blush text-maroon'
                        : 'border-gold/30 hover:border-maroon/50'
                    }`}
                  >
                    Any Rajasthan City
                  </button>
                  {cities.map((c) => (
                    <button
                      key={c._id}
                      type="button"
                      onClick={() => setAnswers({ ...answers, city: c.name })}
                      className={`rounded-2xl border p-4 text-left text-sm font-medium transition ${
                        answers.city === c.name
                          ? 'border-2 border-maroon bg-blush text-maroon'
                          : 'border-gold/30 hover:border-maroon/50'
                      }`}
                    >
                      {c.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h2 className="font-playfair text-2xl text-maroon">How many wedding guests do you expect?</h2>
                <p className="mt-1 text-sm text-wine/70">We match lawn and banquet capacities to your guest list.</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {GUEST_OPTIONS.map((opt) => {
                    const selected = answers.guests?.label === opt.label;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => setAnswers({ ...answers, guests: opt })}
                        className={`flex items-center justify-between rounded-2xl border p-5 text-left transition ${
                          selected
                            ? 'border-2 border-maroon bg-blush text-maroon'
                            : 'border-gold/30 hover:border-maroon/50'
                        }`}
                      >
                        <span className="font-medium">{opt.label}</span>
                        {selected && <CheckCircle2 size={18} className="text-maroon" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <h2 className="font-playfair text-2xl text-maroon">What is your venue starting budget?</h2>
                <p className="mt-1 text-sm text-wine/70">Indicative venue package / buyout budget across wedding days.</p>
                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  {BUDGET_OPTIONS.map((opt) => {
                    const selected = answers.budget?.label === opt.label;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => setAnswers({ ...answers, budget: opt })}
                        className={`flex items-center justify-between rounded-2xl border p-5 text-left transition ${
                          selected
                            ? 'border-2 border-maroon bg-blush text-maroon'
                            : 'border-gold/30 hover:border-maroon/50'
                        }`}
                      >
                        <span className="font-medium">{opt.label}</span>
                        {selected && <CheckCircle2 size={18} className="text-maroon" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 4 && (
              <div>
                <h2 className="font-playfair text-2xl text-maroon">What venue style fits your celebration?</h2>
                <p className="mt-1 text-sm text-wine/70">Pick a preference to see your top 3 Palace Vows matches.</p>
                <div className="mt-5 grid gap-3">
                  {TYPE_OPTIONS.map((opt) => {
                    const selected = answers.type === opt.value;
                    return (
                      <button
                        key={opt.value || 'any'}
                        type="button"
                        onClick={() => setAnswers({ ...answers, type: opt.value })}
                        className={`flex items-center justify-between rounded-2xl border p-5 text-left transition ${
                          selected
                            ? 'border-2 border-maroon bg-blush text-maroon'
                            : 'border-gold/30 hover:border-maroon/50'
                        }`}
                      >
                        <div>
                          <p className="font-playfair text-xl font-semibold text-maroon">{opt.label}</p>
                          <p className="mt-1 text-xs text-wine/75">{opt.desc}</p>
                        </div>
                        {selected && <CheckCircle2 size={20} className="shrink-0 text-maroon" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-8 flex items-center justify-between border-t border-blush pt-5">
              <button
                type="button"
                disabled={step === 1}
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                className="btn-outline disabled:opacity-40"
              >
                <ArrowLeft size={15} /> Back
              </button>

              {step < 4 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.min(4, s + 1))}
                  className="btn-primary"
                >
                  Next <ArrowRight size={15} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={findMatches}
                  className="btn-primary bg-gold font-semibold text-wine hover:bg-maroon hover:text-cream"
                >
                  <Sparkles size={16} /> Show My 3 Matches
                </button>
              )}
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-playfair text-3xl text-maroon">Your Top 3 Venue Matches</h2>
                <p className="mt-1 text-sm text-wine/70">
                  {answers.city || 'All Rajasthan'} · {answers.guests?.label} · {answers.budget?.label}
                </p>
              </div>
              <button type="button" onClick={reset} className="btn-outline text-xs">
                <RotateCcw size={14} /> Adjust Answers
              </button>
            </div>

            {error && (
              <div className="mb-6 rounded-2xl border border-maroon/30 bg-white p-4 text-sm text-maroon">
                {error}
              </div>
            )}

            {loading ? (
              <Spinner label="Matching palaces…" />
            ) : matches.length === 0 ? (
              <EmptyState title="No matching venues found" text="Try adjusting your filters or browse all venues." />
            ) : (
              <div className="grid gap-6 md:grid-cols-3">
                {matches.map(({ venue, reasons }, idx) => (
                  <article key={venue._id} className="card flex flex-col">
                    <div className="relative h-52 overflow-hidden">
                      <LazyImage
                        src={venue.images?.[0]?.url}
                        alt={venue.name}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute left-3 top-3 rounded-full bg-gold px-3 py-1 text-xs font-semibold text-wine shadow">
                        #{idx + 1} Best Match
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <h3 className="font-playfair text-2xl text-maroon">{venue.name}</h3>
                      <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-wine/75">
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={13} className="text-gold" /> {venue.city}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users size={13} className="text-gold" /> {venue.capacityMin}–{venue.capacityMax}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Building2 size={13} className="text-gold" /> {venue.rooms} rooms
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Star size={13} className="fill-gold text-gold" /> {venue.rating}
                        </span>
                      </div>
                      <p className="mt-3 font-semibold text-maroon">
                        From ₹{Number(venue.priceStarting || 0).toLocaleString('en-IN')}
                      </p>
                      {reasons.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {reasons.map((r) => (
                            <span key={r} className="rounded-full bg-blush px-2.5 py-0.5 text-[11px] text-maroon">
                              {r}
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="mt-auto flex gap-2 pt-5">
                        <Link
                          to={`/get-quote?venue=${encodeURIComponent(venue.name)}&city=${encodeURIComponent(
                            venue.city || ''
                          )}&guests=${answers.guests?.max || ''}&budget=${encodeURIComponent(
                            answers.budget?.label || ''
                          )}`}
                          className="btn-primary flex-1 bg-gold text-center text-xs font-semibold text-wine hover:bg-maroon hover:text-cream"
                        >
                          Get Quote
                        </Link>
                        <Link to={`/venues/${venue.slug}`} className="btn-outline flex-1 text-center text-xs">
                          View
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
