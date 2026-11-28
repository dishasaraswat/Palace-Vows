const Venue = require('../models/Venue');
const Vendor = require('../models/Vendor');
const User = require('../models/User');
const Enquiry = require('../models/Enquiry');
const ContactMessage = require('../models/ContactMessage');
const VendorApplication = require('../models/VendorApplication');
const asyncHandler = require('../utils/asyncHandler');

const dashboard = asyncHandler(async (_req, res) => {
  const [
    venues,
    vendors,
    users,
    enquiries,
    messages,
    applications,
    recentEnquiries,
  ] = await Promise.all([
    Venue.countDocuments(),
    Vendor.countDocuments(),
    User.countDocuments({ role: 'user' }),
    Enquiry.countDocuments(),
    ContactMessage.countDocuments(),
    VendorApplication.countDocuments({ status: 'pending' }),
    Enquiry.find().sort({ createdAt: -1 }).limit(8),
  ]);
  res.json({
    counts: { venues, vendors, users, enquiries, messages, applications },
    recentEnquiries,
  });
});

module.exports = { dashboard };
