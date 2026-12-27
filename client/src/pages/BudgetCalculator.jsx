import { useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Calculator,
  CheckCircle2,
  Crown,
  FileImage,
  FileText,
  Loader2,
  Printer,
  RotateCcw,
  Share2,
  Sparkles,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useSettings } from '../context/SettingsContext';
import {
  TIER_KEYS,
  calculateBudget,
  formatINRCompact,
  formatINRFull,
  normalizeRates,
} from '../utils/budgetCalculator';

const STORAGE_KEY = 'pv_budget_calc_v1';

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
  const [searchParams] = useSearchParams();

  const saved = useMemo(() => loadSavedState(), []);
  const urlTier = searchParams.get('tier');
  const urlGuests = Number(searchParams.get('guests'));
  const urlFunctions = Number(searchParams.get('functions'));
  const urlVenueType = searchParams.get('venueType');
  const urlAttire = searchParams.get('attire');

  const [tierKey, setTierKey] = useState(() => {
    if (TIER_KEYS.includes(urlTier)) return urlTier;
    return TIER_KEYS.includes(saved?.tierKey) ? saved.tierKey : 'classic';
  });
  const [guests, setGuests] = useState(() => {
    if (Number.isFinite(urlGuests) && urlGuests >= 50 && urlGuests <= 2000) {
      return Math.round(urlGuests / 10) * 10;
    }
    const g = Number(saved?.guests);
    return Number.isFinite(g) && g >= 50 && g <= 2000 ? Math.round(g / 10) * 10 : 350;
  });
  const [functions, setFunctions] = useState(() => {
    if (Number.isFinite(urlFunctions) && urlFunctions >= 1 && urlFunctions <= 7) {
      return Math.round(urlFunctions);
    }
    const f = Number(saved?.functions);
    return Number.isFinite(f) && f >= 1 && f <= 7 ? Math.round(f) : 3;
  });
  const [venueType, setVenueType] = useState(() => {
    if (urlVenueType === 'hotel' || urlVenueType === 'fort-heritage-resort') return urlVenueType;
    return saved?.venueType === 'hotel' ? 'hotel' : 'fort-heritage-resort';
  });
  const [includeAttire, setIncludeAttire] = useState(() => {
    if (urlAttire === '0' || urlAttire === 'false') return false;
    if (urlAttire === '1' || urlAttire === 'true') return true;
    return typeof saved?.includeAttire === 'boolean' ? saved.includeAttire : true;
  });
  const [exporting, setExporting] = useState(null);
  const exportRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ tierKey, guests, functions, venueType, includeAttire })
      );
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [tierKey, guests, functions, venueType, includeAttire]);

  const estimate = useMemo(
    () =>
      calculateBudget({
        rates,
        tierKey,
        guests,
        functions,
        venueType,
        includeAttire,
      }),
    [rates, tierKey, guests, functions, venueType, includeAttire]
  );

  const resetAll = () => {
    setTierKey('classic');
    setGuests(350);
    setFunctions(3);
    setVenueType('fort-heritage-resort');
    setIncludeAttire(true);
  };

  const quoteBudgetParam = `${estimate.tier.label} · ${formatINRCompact(estimate.lowEstimate)} – ${formatINRCompact(
    estimate.highEstimate
  )}`;
  const quoteHref = `/get-quote?tier=${encodeURIComponent(estimate.tier.label)}&guests=${
    estimate.guests
  }&budget=${encodeURIComponent(quoteBudgetParam)}`;

  const shareUrl = useMemo(() => {
    const params = new URLSearchParams({
      tier: tierKey,
      guests: String(estimate.guests),
      functions: String(estimate.functions),
      venueType,
      attire: includeAttire ? '1' : '0',
    });
    const origin = typeof window !== 'undefined' ? window.location.origin : '';
    return `${origin}/plan/budget-calculator?${params.toString()}`;
  }, [tierKey, estimate.guests, estimate.functions, venueType, includeAttire]);

  const handleShare = async () => {
    const url = shareUrl;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'Palace Vows Wedding Budget Estimate',
          text: `${estimate.tier.label} tier (${estimate.guests} guests, ${estimate.functions} functions): ${formatINRCompact(
            estimate.total
          )}`,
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
      toast.success('Link copied');
    } catch {
      toast.error('Could not copy link');
    }
  };

  const formattedDate = useMemo(
    () =>
      new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    []
  );

  const venueTypeLabel = venueType === 'hotel' ? 'Hotel' : 'Royal Heritage';

  const captureExportCanvas = async () => {
    if (!exportRef.current) throw new Error('Export sheet is not mounted');
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
    const { default: html2canvas } = await import('html2canvas');
    return html2canvas(exportRef.current, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#FFF8F1',
      logging: false,
      windowWidth: 840,
    });
  };

  const handleDownloadPdf = async () => {
    if (exporting) return;
    setExporting('pdf');
    try {
      const [canvas, { jsPDF }] = await Promise.all([captureExportCanvas(), import('jspdf')]);
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 8;
      const maxWidth = pageWidth - margin * 2;
      const maxHeight = pageHeight - margin * 2;
      const scaleRatio = Math.min(maxWidth / canvas.width, maxHeight / canvas.height);
      const renderWidth = canvas.width * scaleRatio;
      const renderHeight = canvas.height * scaleRatio;
      const offsetX = (pageWidth - renderWidth) / 2;
      const offsetY = margin;

      pdf.addImage(imgData, 'PNG', offsetX, offsetY, renderWidth, renderHeight, undefined, 'FAST');
      pdf.save(`palace-vows-budget-${estimate.tierKey}-${estimate.guests}guests.pdf`);
      toast.success('Budget estimate PDF downloaded');
    } catch {
      toast.error('Unable to generate PDF estimate. Please try again.');
    } finally {
      setExporting(null);
    }
  };

  const handleDownloadJpeg = async () => {
    if (exporting) return;
    setExporting('jpeg');
    try {
      const canvas = await captureExportCanvas();
      const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `palace-vows-budget-${estimate.tierKey}-${estimate.guests}guests.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Budget estimate JPEG downloaded');
    } catch {
      toast.error('Unable to generate JPEG estimate. Please try again.');
    } finally {
      setExporting(null);
    }
  };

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
            Select a wedding tier, adjust guest count, functions, and venue style to see a live itemised estimate.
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
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-gold print:text-maroon">
                  TOTAL ESTIMATE
                </p>
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Share budget estimate link"
                  title="Share estimate"
                  className="inline-flex items-center gap-1 rounded-full border border-gold/40 bg-maroon/70 px-2.5 py-1 text-[11px] font-semibold text-gold transition hover:bg-gold hover:text-wine print:hidden"
                >
                  <Share2 size={12} /> Share
                </button>
              </div>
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

            <div className="space-y-2.5 print:hidden">
              <Link
                to={quoteHref}
                className="btn-primary w-full justify-center bg-gold py-3 text-center font-semibold text-wine hover:bg-maroon hover:text-cream"
              >
                <Sparkles size={16} /> Get a tailored quote
              </Link>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  disabled={exporting !== null}
                  className="btn-outline justify-center py-2.5 text-xs disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {exporting === 'pdf' ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <FileText size={15} />
                  )}
                  {exporting === 'pdf' ? 'Preparing...' : 'Download PDF'}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadJpeg}
                  disabled={exporting !== null}
                  className="btn-outline justify-center py-2.5 text-xs disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {exporting === 'jpeg' ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : (
                    <FileImage size={15} />
                  )}
                  {exporting === 'jpeg' ? 'Preparing...' : 'Download JPEG'}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  disabled={exporting !== null}
                  className="btn-outline justify-center py-2.5 text-xs disabled:opacity-60"
                >
                  <Printer size={15} /> Print estimate
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  disabled={exporting !== null}
                  className="btn-outline justify-center py-2.5 text-xs disabled:opacity-60"
                >
                  <Share2 size={15} /> Share
                </button>
              </div>
            </div>

            <p className="text-center text-xs text-wine/60">Indicative estimate. Saved on this device only.</p>
          </div>

          {/* RIGHT CARD: ITEMISED BREAKDOWN */}
          <div className="print-clean rounded-3xl border border-gold/25 bg-white p-6 shadow-card sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-blush pb-4">
              <div>
                <h2 className="font-playfair text-2xl text-maroon">Itemised breakdown</h2>
                <p className="text-xs text-wine/70">
                  Sorted by cost · {estimate.tier.label} tier ({venueTypeLabel})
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

      {/* OFFSCREEN EXPORT TEMPLATE FOR HIGH-RES JPEG & A4 PDF */}
      <div
        aria-hidden="true"
        className="print:hidden"
        style={{ position: 'fixed', left: '-9999px', top: 0, width: '794px', pointerEvents: 'none', zIndex: -1 }}
      >
        <div
          ref={exportRef}
          style={{
            width: '794px',
            backgroundColor: '#FFF8F1',
            color: '#5A1428',
            fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
            border: '2px solid #C9A24B',
            padding: '32px',
            boxSizing: 'border-box',
          }}
        >
          {/* Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '2px solid #E2C275',
              paddingBottom: '18px',
              marginBottom: '22px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div
                style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '14px',
                  backgroundColor: '#5A1428',
                  border: '1.5px solid #C9A24B',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Crown size={24} color="#E2C275" />
              </div>
              <div>
                <div
                  style={{
                    fontFamily: '"Playfair Display", Georgia, serif',
                    fontSize: '26px',
                    fontWeight: 700,
                    color: '#5A1428',
                    lineHeight: 1.1,
                  }}
                >
                  Palace Vows
                </div>
                <div
                  style={{
                    fontSize: '10px',
                    fontWeight: 600,
                    letterSpacing: '0.28em',
                    color: '#9A7426',
                    textTransform: 'uppercase',
                    marginTop: '4px',
                  }}
                >
                  Plan • Cherish · Royal Rajasthan Weddings
                </div>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '11px', fontWeight: 600, color: '#7B1E3A', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
                Wedding Budget Estimate
              </div>
              <div style={{ fontSize: '12px', color: '#5A1428', marginTop: '4px' }}>Date: {formattedDate}</div>
            </div>
          </div>

          {/* Selection parameters */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: '12px',
              marginBottom: '20px',
            }}
          >
            {[
              { label: 'Wedding Tier', value: estimate.tier.label },
              { label: 'Guest Count', value: `${estimate.guests} guests` },
              { label: 'Functions', value: `${estimate.functions} ${estimate.functions === 1 ? 'function' : 'functions'}` },
              { label: 'Venue Style', value: venueTypeLabel },
            ].map((item) => (
              <div
                key={item.label}
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '1px solid #E5D4B3',
                  borderRadius: '12px',
                  padding: '12px 14px',
                }}
              >
                <div style={{ fontSize: '10px', fontWeight: 600, color: '#8A5A67', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  {item.label}
                </div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: '#5A1428', marginTop: '4px' }}>{item.value}</div>
              </div>
            ))}
          </div>

          {/* Total Estimate Hero Box */}
          <div
            style={{
              backgroundColor: '#5A1428',
              borderRadius: '16px',
              border: '1.5px solid #C9A24B',
              padding: '22px 26px',
              color: '#FFF8F1',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '24px',
            }}
          >
            <div>
              <div style={{ fontSize: '11px', fontWeight: 600, letterSpacing: '0.24em', color: '#E2C275', textTransform: 'uppercase' }}>
                Total Estimated Budget
              </div>
              <div
                style={{
                  fontFamily: '"Playfair Display", Georgia, serif',
                  fontSize: '38px',
                  fontWeight: 700,
                  color: '#E2C275',
                  lineHeight: 1.15,
                  marginTop: '4px',
                }}
              >
                {formatINRCompact(estimate.total)}
              </div>
              <div style={{ fontSize: '12px', color: '#F6E8D7', marginTop: '4px' }}>
                Exact total: {formatINRFull(estimate.total)}
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '12px', color: '#FFF8F1', fontWeight: 600 }}>
                {formatINRFull(estimate.perGuest)} per guest
              </div>
              <div style={{ fontSize: '12px', color: '#E5D4B3', marginTop: '6px' }}>
                Estimated Range (±10%):
              </div>
              <div style={{ fontSize: '14px', fontWeight: 700, color: '#E2C275', marginTop: '2px' }}>
                {formatINRCompact(estimate.lowEstimate)} – {formatINRCompact(estimate.highEstimate)}
              </div>
            </div>
          </div>

          {/* Itemised Breakdown */}
          <div
            style={{
              backgroundColor: '#FFFFFF',
              border: '1px solid #E5D4B3',
              borderRadius: '16px',
              padding: '20px 24px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px solid #FBEFEF',
                paddingBottom: '12px',
                marginBottom: '14px',
              }}
            >
              <div
                style={{
                  fontFamily: '"Playfair Display", Georgia, serif',
                  fontSize: '20px',
                  fontWeight: 700,
                  color: '#7B1E3A',
                }}
              >
                Itemised Cost Breakdown
              </div>
              <div style={{ fontSize: '12px', color: '#7B1E3A', fontWeight: 600 }}>
                {estimate.tier.rangeLabel}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {estimate.rows.map((row) => (
                <div key={row.key} style={{ borderBottom: '1px solid #F7ECE6', paddingBottom: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px' }}>
                    <div>
                      <span style={{ fontSize: '13px', fontWeight: 700, color: '#5A1428' }}>{row.name}</span>
                      {row.subtitle && (
                        <span style={{ fontSize: '11px', color: '#8A5A67', marginLeft: '6px' }}>({row.subtitle})</span>
                      )}
                    </div>
                    <div style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <span style={{ fontSize: '13px', fontWeight: 700, color: '#7B1E3A' }}>
                        {formatINRCompact(row.amount)}
                      </span>
                      <span style={{ fontSize: '11px', color: '#8A5A67', marginLeft: '8px' }}>
                        ({row.percent.toFixed(1)}%)
                      </span>
                    </div>
                  </div>
                  <div
                    style={{
                      height: '6px',
                      width: '100%',
                      backgroundColor: '#FBEFEF',
                      borderRadius: '999px',
                      overflow: 'hidden',
                      marginTop: '6px',
                      marginBottom: '4px',
                    }}
                  >
                    <div
                      style={{
                        height: '100%',
                        width: `${Math.min(100, Math.max(row.amount > 0 ? 2 : 0, row.percent))}%`,
                        backgroundColor: '#C9A24B',
                        borderRadius: '999px',
                      }}
                    />
                  </div>
                  <div style={{ fontSize: '11px', color: '#6E4552' }}>{row.formula}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Export Footer */}
          <div
            style={{
              marginTop: '18px',
              paddingTop: '12px',
              borderTop: '1px solid #E5D4B3',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '11px',
              color: '#7A4F5B',
            }}
          >
            <span style={{ fontWeight: 600 }}>Indicative estimate only. Final costs vary by dates, property inventory & custom decor.</span>
            <span style={{ fontWeight: 700, color: '#7B1E3A' }}>Palace Vows · Rajasthan</span>
          </div>
        </div>
      </div>
    </div>
  );
}
