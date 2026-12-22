const mongoose = require('mongoose');

const enquirySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    kind: { type: String, enum: ['venue', 'vendor', 'consultation'], required: true },
    source: { type: String, default: '' },
    targetId: { type: mongoose.Schema.Types.ObjectId },
    targetName: { type: String, default: '' },
    name: { type: String, required: true },
    email: { type: String, default: '' },
    phone: { type: String, required: true },
    eventDate: { type: Date },
    month: { type: String, default: '' },
    budget: { type: String, default: '' },
    city: { type: String, default: '' },
    guests: { type: Number },
    message: { type: String, default: '' },
    status: { type: String, enum: ['new', 'contacted', 'closed'], default: 'new' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Enquiry', enquirySchema);
