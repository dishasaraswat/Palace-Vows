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
    whatsapp: { type: String, default: '919876543210' },
    socials: {
      instagram: { type: String, default: 'https://instagram.com' },
      facebook: { type: String, default: 'https://facebook.com' },
      youtube: { type: String, default: 'https://youtube.com' },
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
  },
  { timestamps: true }
);

const Settings = mongoose.model('Settings', settingsSchema);
Settings.DEFAULT_BUDGET_TIERS = DEFAULT_BUDGET_TIERS;

module.exports = Settings;
