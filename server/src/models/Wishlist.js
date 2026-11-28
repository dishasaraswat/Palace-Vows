const mongoose = require('mongoose');

const wishlistSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    venues: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Venue' }],
    vendors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Vendor' }],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Wishlist', wishlistSchema);
