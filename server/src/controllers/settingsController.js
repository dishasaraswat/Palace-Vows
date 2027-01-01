const Settings = require('../models/Settings');
const Venue = require('../models/Venue');
const Vendor = require('../models/Vendor');
const City = require('../models/City');
const asyncHandler = require('../utils/asyncHandler');
const { isValidHttpUrl, isValidWhatsAppValue } = require('../utils/validators');

async function getSingleton() {
  let s = await Settings.findOne();
  if (!s) s = await Settings.create({});
  if (!Array.isArray(s.budgetTiers) || s.budgetTiers.length === 0) {
    s.budgetTiers = Settings.DEFAULT_BUDGET_TIERS;
  }
  if (!['google', 'builtin'].includes(s.quoteFormMode)) {
    s.quoteFormMode = 'builtin';
  }
  if (!s.budgetCalculatorRates || typeof s.budgetCalculatorRates !== 'object' || !s.budgetCalculatorRates.tiers) {
    s.budgetCalculatorRates = Settings.DEFAULT_CALCULATOR_RATES;
  }
  if (!Array.isArray(s.heroSlides)) {
    s.heroSlides = [];
  }
  return s;
}

function firstCloudinaryImage(venue) {
  const imgs = Array.isArray(venue?.images) ? venue.images : [];
  const cloud = imgs.find((i) => i?.url && /res\.cloudinary\.com/i.test(i.url));
  return cloud?.url || imgs.find((i) => i?.url)?.url || '';
}

const getHeroSlides = asyncHandler(async (_req, res) => {
  const s = await getSingleton();

  // 1. Admin manual override if configured
  if (Array.isArray(s.heroSlides) && s.heroSlides.length > 0) {
    const venueIds = s.heroSlides.map((x) => x.venueId).filter(Boolean);
    const venueDocs = venueIds.length
      ? await Venue.find({ _id: { $in: venueIds }, active: true }).select('name slug city images').lean()
      : [];
    const byId = new Map(venueDocs.map((v) => [String(v._id), v]));

    const manualSlides = s.heroSlides
      .slice(0, 5)
      .map((item) => {
        const v = item.venueId ? byId.get(String(item.venueId)) : null;
        const imageUrl = item.imageUrl || firstCloudinaryImage(v);
        if (!imageUrl) return null;
        return {
          imageUrl,
          title: item.title || v?.name || 'Royal Rajasthan Venue',
          city: item.city || v?.city || 'Rajasthan',
          caption: item.caption || '',
          slug: item.venueSlug || v?.slug || '',
        };
      })
      .filter(Boolean);

    if (manualSlides.length > 0) {
      return res.json({ slides: manualSlides, source: 'manual' });
    }
  }

  // 2. Automatic DB selection: featured & active (priority: Royal Heritage + Cloudinary), fill to 4-5 from active
  const activeVenues = await Venue.find({
    active: true,
    'images.0.url': { $exists: true, $ne: '' },
  })
    .select('name slug city type featured images')
    .sort({ featured: -1, createdAt: -1 })
    .lean();

  const score = (v) => {
    const hasCloud = (v.images || []).some((i) => i?.url && /res\.cloudinary\.com/i.test(i.url));
    const isHeritage = v.type === 'fort-heritage-resort';
    return (hasCloud ? 16 : 0) + (v.featured ? 8 : 0) + (isHeritage ? 4 : 0);
  };

  const sorted = [...activeVenues].sort((a, b) => score(b) - score(a));
  const picked = [];
  const seenImages = new Set();

  for (const v of sorted) {
    if (picked.length >= 5) break;
    const img = firstCloudinaryImage(v);
    if (!img || seenImages.has(img)) continue;
    seenImages.add(img);
    picked.push({
      imageUrl: img,
      title: v.name,
      city: v.city,
      caption: '',
      slug: v.slug,
    });
  }

  res.json({ slides: picked, source: 'auto' });
});

const getPublic = asyncHandler(async (_req, res) => {
  res.json(await getSingleton());
});

const getStats = asyncHandler(async (_req, res) => {
  const [venues, cities, vendors, s] = await Promise.all([
    Venue.countDocuments(),
    City.countDocuments({ active: true }),
    Vendor.countDocuments(),
    getSingleton(),
  ]);
  res.json({
    venues,
    cities,
    vendors,
    couples: Number(s.happyCouples) || 450,
  });
});

const update = asyncHandler(async (req, res) => {
  const s = await getSingleton();
  const {
    phone,
    email,
    address,
    whatsapp,
    socials,
    mapEmbed,
    googleFormUrl,
    googleFormTitle,
    quoteFormMode,
    happyCouples,
    budgetTiers,
    budgetCalculatorRates,
    heroSlides,
  } = req.body;
  if (phone !== undefined) s.phone = phone;
  if (email !== undefined) s.email = email;
  if (address !== undefined) s.address = address;
  if (whatsapp !== undefined) {
    const rawWa = String(whatsapp).trim();
    if (rawWa && !isValidWhatsAppValue(rawWa)) {
      const err = new Error('WhatsApp must be a valid https://wa.me/<number> URL or phone number');
      err.statusCode = 400;
      throw err;
    }
    if (rawWa && !/^https?:\/\//i.test(rawWa)) {
      const digits = rawWa.replace(/\D/g, '');
      s.whatsapp = digits ? `https://wa.me/${digits}` : '';
    } else {
      s.whatsapp = rawWa;
    }
  }
  if (mapEmbed !== undefined) {
    const trimmedMap = String(mapEmbed).trim();
    if (trimmedMap && !isValidHttpUrl(trimmedMap)) {
      const err = new Error('Map Embed URL must be a valid http:// or https:// URL');
      err.statusCode = 400;
      throw err;
    }
    s.mapEmbed = trimmedMap;
  }
  if (googleFormTitle !== undefined) s.googleFormTitle = String(googleFormTitle).trim();
  if (quoteFormMode !== undefined) {
    const mode = String(quoteFormMode).trim();
    if (!['google', 'builtin'].includes(mode)) {
      const err = new Error('Quote form mode must be "google" or "builtin"');
      err.statusCode = 400;
      throw err;
    }
    s.quoteFormMode = mode;
  }
  if (googleFormUrl !== undefined) {
    const trimmedUrl = String(googleFormUrl).trim();
    if (trimmedUrl && !/^https:\/\/docs\.google\.com\/forms(\/|$)/i.test(trimmedUrl)) {
      const err = new Error('Google Form URL must start with https://docs.google.com/forms');
      err.statusCode = 400;
      throw err;
    }
    s.googleFormUrl = trimmedUrl;
  }
  if (happyCouples !== undefined && !Number.isNaN(Number(happyCouples))) {
    s.happyCouples = Math.max(0, Number(happyCouples));
  }
  if (budgetTiers !== undefined) {
    let parsed = budgetTiers;
    if (typeof parsed === 'string') {
      try {
        parsed = JSON.parse(parsed);
      } catch {
        const err = new Error('Budget tiers must be valid JSON');
        err.statusCode = 400;
        throw err;
      }
    }
    if (!Array.isArray(parsed)) {
      const err = new Error('Budget tiers must be an array');
      err.statusCode = 400;
      throw err;
    }
    s.budgetTiers = parsed
      .filter((t) => t && String(t.name || '').trim())
      .map((t) => ({
        name: String(t.name).trim(),
        guests: String(t.guests || '').trim(),
        nights: String(t.nights || '').trim(),
        range: String(t.range || '').trim(),
        description: String(t.description || '').trim(),
      }));
  }
  if (socials) {
    const currentSocials = s.socials?.toObject ? s.socials.toObject() : s.socials || {};
    const nextSocials = { ...currentSocials };
    for (const [key, label] of [
      ['instagram', 'Instagram URL'],
      ['facebook', 'Facebook URL'],
      ['youtube', 'YouTube URL'],
    ]) {
      if (socials[key] !== undefined) {
        const val = String(socials[key] || '').trim();
        if (val && !isValidHttpUrl(val)) {
          const err = new Error(`${label} must be a valid http:// or https:// URL`);
          err.statusCode = 400;
          throw err;
        }
        nextSocials[key] = val;
      }
    }
    s.socials = nextSocials;
  }
  if (budgetCalculatorRates !== undefined) {
    let parsedRates = budgetCalculatorRates;
    if (typeof parsedRates === 'string') {
      try {
        parsedRates = JSON.parse(parsedRates);
      } catch {
        const err = new Error('Budget Calculator Rates must be valid JSON');
        err.statusCode = 400;
        throw err;
      }
    }
    if (!parsedRates || typeof parsedRates !== 'object' || Array.isArray(parsedRates)) {
      const err = new Error('Budget Calculator Rates must be a JSON object');
      err.statusCode = 400;
      throw err;
    }
    if (!parsedRates.tiers || typeof parsedRates.tiers !== 'object') {
      const err = new Error('Budget Calculator Rates must include a "tiers" object');
      err.statusCode = 400;
      throw err;
    }
    const buf = Number(parsedRates.bufferPercent);
    if (Number.isNaN(buf) || buf < 0 || buf > 50) {
      const err = new Error('bufferPercent must be a number between 0 and 50');
      err.statusCode = 400;
      throw err;
    }
    s.budgetCalculatorRates = parsedRates;
    s.markModified('budgetCalculatorRates');
  }
  if (heroSlides !== undefined) {
    let parsedSlides = heroSlides;
    if (typeof parsedSlides === 'string') {
      try {
        parsedSlides = JSON.parse(parsedSlides);
      } catch {
        const err = new Error('Hero slides must be valid JSON');
        err.statusCode = 400;
        throw err;
      }
    }
    if (!Array.isArray(parsedSlides)) {
      const err = new Error('Hero slides must be an array');
      err.statusCode = 400;
      throw err;
    }
    s.heroSlides = parsedSlides
      .slice(0, 5)
      .filter((item) => item && (item.venueId || String(item.imageUrl || '').trim()))
      .map((item) => ({
        venueId: item.venueId || undefined,
        venueSlug: String(item.venueSlug || '').trim(),
        imageUrl: String(item.imageUrl || '').trim(),
        title: String(item.title || '').trim(),
        city: String(item.city || '').trim(),
        caption: String(item.caption || '').trim(),
      }));
  }
  await s.save();
  res.json(s);
});

module.exports = { getPublic, getStats, getHeroSlides, update };
