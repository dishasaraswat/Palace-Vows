import { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Calculator, CheckCircle2, Crown, Printer, RotateCcw, Sparkles } from 'lucide-react';
import api from '../api/axios';
import { useSettings } from '../context/SettingsContext';
import {
  TIER_KEYS,
  calculateBudget,
  formatINRCompact,
  formatINRFull,
  normalizeRates,
} from '../utils/budgetCalculator';

const STORAGE_KEY = 'pv_budget_calc_v1';
const FALLBACK_CITIES = [
  'Jaipur',
  'Udaipur',
  'Jodhpur',
  'Jaisalmer',
  'Pushkar',
  'Kumbhalgarh',
  'Ranthambore',
  'Bikaner',
  'Neemrana',
];

function loadSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

export default function BudgetCalculator() {
  const s = useSettings() || {};
  const rates = useMemo(() => normalizeRates(s.budgetCalculatorRates), [s.budgetCalculatorRates]);

  const saved = useMemo(() => loadSavedState(), []);
  const [tierKey, setTierKey] = useState(TIER_KEYS.includes(saved?.tierKey) ? saved.tierKey : 'classic');
  const [guests, setGuests] = useState(() => {
    const g = Number(saved?.guests);
    return Number.isFinite(g) && g >= 50 && g <= 2000 ? Math.round(g / 10) * 10 : 350;
  });
  const [functions, setFunctions] = useState(() => {
    const f = Number(saved?.functions);
    return Number.isFinite(f) && f >= 1 && f <= 7 ? Math.round(f) : 3;
  });
  const [city, setCity] = useState(typeof saved?.city === 'string' && saved.city ? saved.city : 'Jaipur');
  const [venueType, setVenueType] = useState(saved?.venueType === 'hotel' ? 'hotel' : 'fort-heritage-resort');
  const [includeAttire, setIncludeAttire] = useState(
    typeof saved?.includeAttire === 'boolean' ? saved.includeAttire : true
  );
  const [cities, setCities] = useState(FALLBACK_CITIES);

  useEffect(() => {
    api
      .get('/cities')
      .then((r) => {
        const list = Array.isArray(r.data) ? r.data.map((c) => c.name).filter(Boolean) : [];
        if (list.length > 0) setCities(list);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ tierKey, guests, functions, city, venueType, includeAttire })
      );
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [tierKey, guests, functions, city, venueType, includeAttire]);

  const estimate = useMemo(
    () =>
      calculateBudget({
        rates,
        tierKey,
        guests,
        functions,
        city,
        venueType,
        includeAttire,
      }),
    [rates, tierKey, guests, functions, city, venueType, includeAttire]
  );

  const resetAll = () => {
    setTierKey('classic');
    setGuests(350);
    setFunctions(3);
    setCity('Jaipur');
    setVenueType('fort-heritage-resort');
    setIncludeAttire(true);
  };

  const quoteBudgetParam = `${estimate.tier.label} · ${formatINRCompact(estimate.lowEstimate)} – ${formatINRCompact(
    estimate.highEstimate
  )}`;
  const quoteHref = `/get-quote?tier=${encodeURIComponent(estimate.tier.label)}&city=${encodeURIComponent(
    city
  )}&guests=${estimate.guests}&budget=${encodeURIComponent(quoteBudgetParam)}`;

  return (
    <div>
      <Helmet>
        <title>Wedding Budget Calculator · Palace Vows</title>
        <meta
          name="description"
          content="Estimate your Rajasthan destination wedding cost across venue, catering, decor, photography, stay, and entertainment with Palace Vows."
        />
      </Helmet>

      <section className="bg-wine py-12 text-cream print:bg-white print:py-4 print:text-maroon">
        <div className="mx-auto max-w-7xl px-4 text-center">
          <p className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.35em] text-gold">
            <Calculator size={14} /> PLAN YOUR CELEBRATION
          </p>
          <h1 className="mt-2 font-playfair text-3xl sm:text-4xl md:text-5xl">Wedding Budget Calculator</h1>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-cream/85 print:text-wine/80">
            Select a wedding tier, adjust guest count, functions, and Rajasthan city to see a live itemised estimate.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-10">
        {/* TOP: 4 SELECTABLE TIER CARDS */}
        <div>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-playfair text-xl text-maroon">1. Choose your celebration style</h2>
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-maroon hover:underline print:hidden"
            >
              <RotateCcw size={13} /> Reset defaults
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TIER_KEYS.map((key) => {
              const t = rates.tiers[key];
              const selected = tierKey === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTierKey(key)}
                  aria-pressed={selected}
                  className={`flex flex-col justify-between rounded-2xl p-5 text-left transition duration-200 ${
                    selected
                      ? 'border-2 border-maroon bg-blush shadow-card'
                      : 'border border-gold/30 bg-white hover:-translate-y-0.5 hover:border-maroon/50 hover:shadow-card'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          selected ? 'bg-maroon text-cream' : 'bg-blush text-maroon'
                        }`}
                      >
                        {t.rangeLabel}
                      </span>
                      {selected ? (
                        <CheckCircle2 size={17} className="text-maroon" />
                      ) : (
                        <Crown size={16} className="text-gold" />
                      )}
                    </div>
                    <h3 className="mt-3 font-playfair text-2xl font-semibold text-maroon">{t.label}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-wine/75">{t.description}</p>
                  </div>
                  <p className="mt-3 border-t border-gold/20 pt-2 text-[11px] font-medium text-wine/70">
                    Base plate: {formatINRFull(t.plateRate)}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* MAIN SPLIT: LEFT CONTROLS / RIGHT ITEMISED BREAKDOWN */}
        <div className="grid items-start gap-8 lg:grid-cols-[0.95fr_1.25fr]">
          {/* LEFT CARD: CONTROLS + TOTAL */}
          <div className="print-clean space-y-6 rounded-3xl border border-gold/25 bg-white p-6 shadow-card sm:p-7">
            <h2 className="font-playfair text-2xl text-maroon">2. Customise your wedding</h2>

            {/* Guests slider */}
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="calc-guests" className="text-sm font-medium text-wine">
                  Total guests
                </label>
                <span className="rounded-full bg-blush px-3 py-0.5 text-sm font-semibold text-maroon">
                  {guests} guests
                </span>
              </div>
              <input
                id="calc-guests"
                type="range"
                min={50}
                max={2000}
                step={10}
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                className="mt-3 h-2.5 w-full cursor-pointer appearance-none rounded-full border-0 bg-blush p-0 accent-maroon"
              />
              <div className="mt-1.5 flex justify-between text-[11px] text-wine/60">
                <span>50</span>
                <span>500</span>
                <span>1000</span>
                <span>1500</span>
                <span>2000</span>
              </div>
            </div>

            {/* Functions slider */}
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="calc-functions" className="text-sm font-medium text-wine">
                  Number of functions
                </label>
                <span className="rounded-full bg-blush px-3 py-0.5 text-sm font-semibold text-maroon">
                  {functions} {functions === 1 ? 'function' : 'functions'}
                </span>
              </div>
              <input
                id="calc-functions"
                type="range"
                min={1}
                max={7}
                step={1}
                value={functions}
                onChange={(e) => setFunctions(Number(e.target.value))}
                className="mt-3 h-2.5 w-full cursor-pointer appearance-none rounded-full border-0 bg-blush p-0 accent-maroon"
              />
              <div className="mt-1.5 flex justify-between text-[11px] text-wine/60">
                <span>1</span>
                <span>2</span>
                <span>3</span>
                <span>4</span>
                <span>5</span>
                <span>6</span>
                <span>7</span>
              </div>
              <p className="mt-1 text-xs text-wine/65">Haldi, Mehendi, Sangeet, Wedding, Reception</p>
            </div>

            {/* City select */}
            <div>
              <label htmlFor="calc-city" className="mb-1.5 block text-sm font-medium text-wine">
                Rajasthan city
              </label>
              <select id="calc-city" value={city} onChange={(e) => setCity(e.target.value)}>
                {cities.map((cName) => {
                  const mult = rates.cityMultipliers[cName] ?? rates.cityMultipliers.default ?? 1;
                  return (
                    <option key={cName} value={cName}>
                      {cName} {mult !== 1 ? `(${mult.toFixed(2)}x)` : '(1.00x)'}
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Venue type toggle */}
            <div>
              <span className="mb-1.5 block text-sm font-medium text-wine">Venue type</span>
              <div className="grid grid-cols-2 gap-2 rounded-2xl bg-blush/70 p-1.5">
                {[
                  { value: 'hotel', label: 'Hotel' },
                  { value: 'fort-heritage-resort', label: 'Royal Heritage' },
                ].map((opt) => {
                  const active = venueType === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setVenueType(opt.value)}
                      className={`rounded-xl py-2.5 text-xs font-semibold transition sm:text-sm ${
                        active ? 'bg-maroon text-cream shadow-sm' : 'text-wine hover:bg-white/70'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* TOTAL ESTIMATE */}
            <div className="rounded-2xl border border-gold/40 bg-wine p-6 text-cream print:bg-blush print:text-maroon">
              <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-gold print:text-maroon">
                TOTAL ESTIMATE
              </p>
              <p className="mt-2 font-playfair text-4xl font-bold text-gold sm:text-5xl print:text-maroon">
                {formatINRCompact(estimate.total)}
              </p>
              <p className="mt-2 text-sm text-cream/90 print:text-wine">
                about {formatINRFull(estimate.perGuest)} per guest
              </p>
              <p className="mt-1 text-xs text-cream/75 print:text-wine/80">
                Range (±10%): {formatINRCompact(estimate.lowEstimate)} – {formatINRCompact(estimate.highEstimate)}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row print:hidden">
              <Link
                to={quoteHref}
                className="btn-primary flex-1 bg-gold py-3 text-center font-semibold text-wine hover:bg-maroon hover:text-cream"
              >
                <Sparkles size={16} /> Get a tailored quote
              </Link>
              <button type="button" onClick={() => window.print()} className="btn-outline py-3">
                <Printer size={16} /> Print estimate
              </button>
            </div>

            <p className="text-center text-xs text-wine/60">Indicative estimate. Saved on this device only.</p>
          </div>

          {/* RIGHT CARD: ITEMISED BREAKDOWN */}
          <div className="print-clean rounded-3xl border border-gold/25 bg-white p-6 shadow-card sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blush pb-4">
              <div>
                <h2 className="font-playfair text-2xl text-maroon">Itemised breakdown</h2>
                <p className="text-xs text-wine/70">
                  Sorted by cost · {estimate.tier.label} tier in {city} (
                  {venueType === 'hotel' ? 'Hotel' : 'Royal Heritage'})
                </p>
              </div>
              <span className="rounded-full bg-blush px-3 py-1 text-xs font-semibold text-maroon">
                {formatINRFull(estimate.total)}
              </span>
            </div>

            <div className="mt-5 space-y-5">
              {estimate.rows.map((row) => (
                <div key={row.key} className="space-y-1.5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-maroon">{row.name}</span>
                      {row.subtitle && <span className="text-xs text-wine/60">({row.subtitle})</span>}
                      {row.optional && (
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-blush px-2.5 py-0.5 text-[11px] font-medium text-maroon print:hidden">
                          <input
                            type="checkbox"
                            className="h-3.5 w-3.5 w-auto cursor-pointer accent-maroon"
                            checked={includeAttire}
                            onChange={(e) => setIncludeAttire(e.target.checked)}
                          />
                          Include
                        </label>
                      )}
                    </div>
                    <div className="text-right">
                      <span className="font-semibold text-maroon">{formatINRCompact(row.amount)}</span>
                      <span className="ml-2 text-xs text-wine/65">{row.percent.toFixed(1)}%</span>
                    </div>
                  </div>

                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-blush">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-gold to-maroon transition-all duration-500 ease-out"
                      style={{ width: `${Math.min(100, Math.max(row.amount > 0 ? 2 : 0, row.percent))}%` }}
                    />
                  </div>

                  <p className="text-xs text-wine/65">{row.formula}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
