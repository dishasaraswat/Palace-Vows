const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema(
  {
    phone: { type: String, default: '+91 141 000 0000' },
    email: { type: String, default: 'hello@colorsevents.com' },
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
  },
  { timestamps: true }
);

module.exports = mongoose.model('Settings', settingsSchema);
