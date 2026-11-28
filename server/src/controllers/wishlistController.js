const Wishlist = require('../models/Wishlist');
const asyncHandler = require('../utils/asyncHandler');

async function getOrCreate(userId) {
  let list = await Wishlist.findOne({ user: userId });
  if (!list) list = await Wishlist.create({ user: userId, venues: [], vendors: [] });
  return list;
}

const getMine = asyncHandler(async (req, res) => {
  const list = await getOrCreate(req.user._id);
  await list.populate('venues vendors');
  res.json(list);
});

const toggleVenue = asyncHandler(async (req, res) => {
  const list = await getOrCreate(req.user._id);
  const id = req.body.venueId;
  const exists = list.venues.some((v) => String(v) === String(id));
  if (exists) list.venues = list.venues.filter((v) => String(v) !== String(id));
  else list.venues.push(id);
  await list.save();
  await list.populate('venues vendors');
  res.json(list);
});

const toggleVendor = asyncHandler(async (req, res) => {
  const list = await getOrCreate(req.user._id);
  const id = req.body.vendorId;
  const exists = list.vendors.some((v) => String(v) === String(id));
  if (exists) list.vendors = list.vendors.filter((v) => String(v) !== String(id));
  else list.vendors.push(id);
  await list.save();
  await list.populate('venues vendors');
  res.json(list);
});

module.exports = { getMine, toggleVenue, toggleVendor };
