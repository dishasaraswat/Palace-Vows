const mongoose = require('mongoose');

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
  },
  { _id: true }
);

const faqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    answer: { type: String, required: true },
  },
  { _id: false }
);

const venueSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    type: { type: String, enum: ['hotel', 'fort-heritage-resort'], required: true },
    city: { type: String, required: true },
    address: { type: String, default: '' },
    lat: { type: Number, default: 26.9124 },
    lng: { type: Number, default: 75.7873 },
    description: { type: String, default: '' },
    images: [imageSchema],
    pricePerPlate: { type: Number, default: 0 },
    priceStarting: { type: Number, default: 0 },
    capacityMin: { type: Number, default: 50 },
    capacityMax: { type: Number, default: 500 },
    rooms: { type: Number, default: 0 },
    amenities: [{ type: String }],
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    featured: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
    imported: { type: Boolean, default: false },
    importedFiles: [{ type: String }],
    faqs: [faqSchema],
  },
  { timestamps: true }
);

venueSchema.index({ name: 'text', city: 'text', description: 'text' });

module.exports = mongoose.model('Venue', venueSchema);
