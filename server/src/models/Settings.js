const mongoose = require('mongoose');

const DEFAULT_BUDGET_TIERS = [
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

const DEFAULT_CALCULATOR_RATES = {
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

const budgetTierSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    guests: { type: String, default: '', trim: true },
    nights: { type: String, default: '', trim: true },
    range: { type: String, default: '', trim: true },
    description: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const settingsSchema = new mongoose.Schema(
  {
    phone: { type: String, default: '+91 141 000 0000' },
    email: { type: String, default: 'hello@palacevows.com' },
    address: {
      type: String,
      default: 'C-Scheme, Jaipur, Rajasthan 302001',
    },
    whatsapp: { type: String, default: 'https://wa.me/919876543210' },
    socials: {
      instagram: { type: String, default: 'https://instagram.com/palacevows' },
      facebook: { type: String, default: 'https://facebook.com/palacevows' },
      youtube: { type: String, default: 'https://youtube.com/@palacevows' },
    },
    mapEmbed: {
      type: String,
      default:
        'https://maps.google.com/maps?q=Jaipur%2C%20Rajasthan&t=&z=12&ie=UTF8&iwloc=&output=embed',
    },
    googleFormUrl: { type: String, default: '' },
    googleFormTitle: { type: String, default: '' },
    quoteFormMode: { type: String, enum: ['google', 'builtin'], default: 'builtin' },
    happyCouples: { type: Number, default: 450 },
    budgetTiers: { type: [budgetTierSchema], default: () => DEFAULT_BUDGET_TIERS },
    budgetCalculatorRates: {
      type: mongoose.Schema.Types.Mixed,
      default: () => DEFAULT_CALCULATOR_RATES,
    },
    heroSlides: {
      type: [
        {
          venueId: { type: mongoose.Schema.Types.ObjectId, ref: 'Venue' },
          venueSlug: { type: String, default: '', trim: true },
          imageUrl: { type: String, default: '', trim: true },
          title: { type: String, default: '', trim: true },
          city: { type: String, default: '', trim: true },
          caption: { type: String, default: '', trim: true },
        },
      ],
      default: () => [],
    },
  },
  { timestamps: true }
);

const Settings = mongoose.model('Settings', settingsSchema);
Settings.DEFAULT_BUDGET_TIERS = DEFAULT_BUDGET_TIERS;
Settings.DEFAULT_CALCULATOR_RATES = DEFAULT_CALCULATOR_RATES;

module.exports = Settings;
