export const DEFAULT_CALCULATOR_RATES = {
  tiers: {
    essential: {
      label: 'Essential',
      rangeLabel: '₹15L – ₹30L',
      description: 'Intimate, well-managed city hotel with key wedding vendors',
      plateRate: 2200,
      decorPerFn: 120000,
      photoPerFn: 55000,
      plannerBase: 175000,
      stayPerGuest: 2500,
      entertainmentPerFn: 55000,
      attireBase: 150000,
    },
    classic: {
      label: 'Classic',
      rangeLabel: '₹30L – ₹60L',
      description: 'Heritage hotel or haveli with named photographer and full decor',
      plateRate: 3500,
      decorPerFn: 250000,
      photoPerFn: 100000,
      plannerBase: 350000,
      stayPerGuest: 4500,
      entertainmentPerFn: 110000,
      attireBase: 300000,
    },
    grand: {
      label: 'Grand',
      rangeLabel: '₹60L – ₹1.2Cr',
      description: 'Palace or fort venue with premium vendors and designer decor',
      plateRate: 5500,
      decorPerFn: 500000,
      photoPerFn: 180000,
      plannerBase: 650000,
      stayPerGuest: 8000,
      entertainmentPerFn: 220000,
      attireBase: 550000,
    },
    royal: {
      label: 'Royal',
      rangeLabel: '₹1.2Cr+',
      description: 'Iconic palace takeover with top planner and headline entertainment',
      plateRate: 8500,
      decorPerFn: 950000,
      photoPerFn: 320000,
      plannerBase: 1200000,
      stayPerGuest: 14000,
      entertainmentPerFn: 450000,
      attireBase: 950000,
    },
  },
  cityMultipliers: {
    Udaipur: 1.25,
    Jaisalmer: 1.2,
    Jodhpur: 1.15,
    Jaipur: 1.1,
    Kumbhalgarh: 1.1,
    Ranthambore: 1.15,
    Neemrana: 1.05,
    Pushkar: 1.0,
    Bikaner: 0.95,
    default: 1.0,
  },
  venueTypeMultipliers: {
    hotel: 1.0,
    'fort-heritage-resort': 1.22,
  },
  bufferPercent: 10,
};

export const TIER_KEYS = ['essential', 'classic', 'grand', 'royal'];

function safeNum(val, fallback) {
  const n = Number(val);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

export function normalizeRates(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const tiers = {};
  for (const key of TIER_KEYS) {
    const def = DEFAULT_CALCULATOR_RATES.tiers[key];
    const incoming = src.tiers?.[key] || {};
    tiers[key] = {
      label: String(incoming.label || def.label),
      rangeLabel: String(incoming.rangeLabel || def.rangeLabel),
      description: String(incoming.description || def.description),
      plateRate: safeNum(incoming.plateRate, def.plateRate),
      decorPerFn: safeNum(incoming.decorPerFn, def.decorPerFn),
      photoPerFn: safeNum(incoming.photoPerFn, def.photoPerFn),
      plannerBase: safeNum(incoming.plannerBase, def.plannerBase),
      stayPerGuest: safeNum(incoming.stayPerGuest, def.stayPerGuest),
      entertainmentPerFn: safeNum(incoming.entertainmentPerFn, def.entertainmentPerFn),
      attireBase: safeNum(incoming.attireBase, def.attireBase),
    };
  }
  const cityMultipliers = { ...DEFAULT_CALCULATOR_RATES.cityMultipliers };
  if (src.cityMultipliers && typeof src.cityMultipliers === 'object') {
    for (const [k, v] of Object.entries(src.cityMultipliers)) {
      const n = Number(v);
      if (Number.isFinite(n) && n > 0 && n <= 5) cityMultipliers[k] = n;
    }
  }
  const venueTypeMultipliers = {
    hotel: safeNum(src.venueTypeMultipliers?.hotel, DEFAULT_CALCULATOR_RATES.venueTypeMultipliers.hotel) || 1,
    'fort-heritage-resort':
      safeNum(
        src.venueTypeMultipliers?.['fort-heritage-resort'],
        DEFAULT_CALCULATOR_RATES.venueTypeMultipliers['fort-heritage-resort']
      ) || 1.22,
  };
  const buf = Number(src.bufferPercent);
  const bufferPercent = Number.isFinite(buf) && buf >= 0 && buf <= 50 ? buf : DEFAULT_CALCULATOR_RATES.bufferPercent;

  return { tiers, cityMultipliers, venueTypeMultipliers, bufferPercent };
}

export function formatINRCompact(amount) {
  const n = Math.max(0, Math.round(Number(amount) || 0));
  if (n >= 10000000) {
    return `Rs ${(n / 10000000).toFixed(2)} Cr`;
  }
  if (n >= 100000) {
    const l = n / 100000;
    return `Rs ${l >= 10 ? l.toFixed(1) : l.toFixed(2)} L`;
  }
  return `Rs ${n.toLocaleString('en-IN')}`;
}

export function formatINRFull(amount) {
  const n = Math.max(0, Math.round(Number(amount) || 0));
  return `Rs ${n.toLocaleString('en-IN')}`;
}

export function calculateBudget({
  rates: rawRates,
  tierKey = 'classic',
  guests: rawGuests = 350,
  functions: rawFunctions = 3,
  city = 'Jaipur',
  venueType = 'fort-heritage-resort',
  includeAttire = true,
}) {
  const rates = normalizeRates(rawRates);
  const safeTierKey = TIER_KEYS.includes(tierKey) ? tierKey : 'classic';
  const tier = rates.tiers[safeTierKey];
  const guests = Math.min(2000, Math.max(50, Math.round((Number(rawGuests) || 350) / 10) * 10));
  const functions = Math.min(7, Math.max(1, Math.round(Number(rawFunctions) || 3)));
  const safeVenueType = venueType === 'hotel' ? 'hotel' : 'fort-heritage-resort';

  const cityMult = rates.cityMultipliers[city] ?? rates.cityMultipliers.default ?? 1;
  const venueMult = rates.venueTypeMultipliers[safeVenueType] ?? 1;
  const nights = Math.max(1, Math.ceil(functions / 2));

  const effectivePlate = Math.round(tier.plateRate * cityMult * venueMult);
  const venueAndCatering = effectivePlate * guests * functions;
  const decorAndFlorals = Math.round(tier.decorPerFn * functions * cityMult * venueMult);
  const photographyAndFilm = Math.round(tier.photoPerFn * functions);
  const plannerAndProduction = Math.round(tier.plannerBase * (1 + (functions - 1) * 0.12));
  const guestStayAndTravel = Math.round(tier.stayPerGuest * guests * nights * cityMult);
  const entertainment = Math.round(tier.entertainmentPerFn * functions);
  const attireAndJewellery = includeAttire ? Math.round(tier.attireBase) : 0;

  const subtotal =
    venueAndCatering +
    decorAndFlorals +
    photographyAndFilm +
    plannerAndProduction +
    guestStayAndTravel +
    entertainment +
    attireAndJewellery;

  const bufferAmount = Math.round(subtotal * (rates.bufferPercent / 100));
  const total = subtotal + bufferAmount;

  const multTags = [];
  if (cityMult !== 1) multTags.push(`${city} ${cityMult}x`);
  if (venueMult !== 1) multTags.push(`Royal Heritage ${venueMult}x`);
  const multSuffix = multTags.length ? ` (${multTags.join(' · ')})` : '';

  const rows = [
    {
      key: 'venue',
      name: 'Venue and catering',
      amount: venueAndCatering,
      formula: `${formatINRFull(effectivePlate)}/plate × ${guests} guests × ${functions} function${functions > 1 ? 's' : ''}${multSuffix}`,
    },
    {
      key: 'decor',
      name: 'Decor and florals',
      subtitle: 'mandap, stage, lighting, entrance',
      amount: decorAndFlorals,
      formula: `${formatINRFull(tier.decorPerFn)}/function × ${functions} function${functions > 1 ? 's' : ''}${multSuffix}`,
    },
    {
      key: 'stay',
      name: 'Guest stay and travel',
      subtitle: 'room blocks, transfers, hampers',
      amount: guestStayAndTravel,
      formula: `${formatINRFull(tier.stayPerGuest)}/guest × ${guests} guests × ${nights} night${nights > 1 ? 's' : ''}${cityMult !== 1 ? ` (${city} ${cityMult}x)` : ''}`,
    },
    {
      key: 'planner',
      name: 'Planner and production',
      subtitle: 'logistics, crew, hospitality',
      amount: plannerAndProduction,
      formula: `${formatINRFull(tier.plannerBase)} base scaled for ${functions} function${functions > 1 ? 's' : ''}`,
    },
    {
      key: 'photo',
      name: 'Photography and film',
      amount: photographyAndFilm,
      formula: `${formatINRFull(tier.photoPerFn)}/function × ${functions} function${functions > 1 ? 's' : ''}`,
    },
    {
      key: 'entertainment',
      name: 'Entertainment',
      subtitle: 'DJ, live band, folk artists',
      amount: entertainment,
      formula: `${formatINRFull(tier.entertainmentPerFn)}/function × ${functions} function${functions > 1 ? 's' : ''}`,
    },
    {
      key: 'attire',
      name: 'Attire, makeup and jewellery',
      optional: true,
      amount: attireAndJewellery,
      formula: includeAttire
        ? `${tier.label} tier wardrobe & styling estimate`
        : 'Excluded from total (toggle on to include)',
    },
    {
      key: 'buffer',
      name: `Buffer (${rates.bufferPercent}%)`,
      amount: bufferAmount,
      formula: `${rates.bufferPercent}% contingency on ${formatINRCompact(subtotal)} subtotal`,
    },
  ]
    .map((r) => ({
      ...r,
      percent: total > 0 ? Math.round((r.amount / total) * 1000) / 10 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);

  return {
    tier,
    tierKey: safeTierKey,
    guests,
    functions,
    city,
    venueType: safeVenueType,
    includeAttire,
    total,
    perGuest: Math.round(total / guests),
    lowEstimate: Math.round(total * 0.9),
    highEstimate: Math.round(total * 1.1),
    bufferPercent: rates.bufferPercent,
    rows,
  };
}
