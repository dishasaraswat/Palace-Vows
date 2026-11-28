const mongoose = require('mongoose');

const imageSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, default: '' },
  },
  { _id: true }
);

const vendorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    category: { type: String, enum: ['photographer', 'wedding-favor'], required: true },
    city: { type: String, required: true },
    description: { type: String, default: '' },
    images: [imageSchema],
    startingPrice: { type: Number, default: 0 },
    phone: { type: String, default: '' },
    email: { type: String, default: '' },
    featured: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

vendorSchema.index({ name: 'text', city: 'text', description: 'text' });

module.exports = mongoose.model('Vendor', vendorSchema);
