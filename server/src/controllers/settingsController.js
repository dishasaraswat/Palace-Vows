const Settings = require('../models/Settings');
const Venue = require('../models/Venue');
const Vendor = require('../models/Vendor');
const City = require('../models/City');
const asyncHandler = require('../utils/asyncHandler');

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
  return s;
}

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
  } = req.body;
  if (phone !== undefined) s.phone = phone;
  if (email !== undefined) s.email = email;
  if (address !== undefined) s.address = address;
  if (whatsapp !== undefined) s.whatsapp = whatsapp;
  if (mapEmbed !== undefined) s.mapEmbed = mapEmbed;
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
    s.socials = { ...currentSocials, ...socials };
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
  await s.save();
  res.json(s);
});

module.exports = { getPublic, getStats, update };
