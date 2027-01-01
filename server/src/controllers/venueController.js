const mongoose = require('mongoose');
const Venue = require('../models/Venue');
const asyncHandler = require('../utils/asyncHandler');
const { uniqueSlug } = require('../utils/slugify');
const { paginate, paged } = require('../utils/paginate');
const { uploadMany, destroyImage } = require('../utils/upload');

function publicFilter() {
  return { active: true };
}

const listPublic = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query);
  const filter = publicFilter();
  if (req.query.ids) {
    const validIds = String(req.query.ids)
      .split(',')
      .map((s) => s.trim())
      .filter((id) => mongoose.Types.ObjectId.isValid(id));
    if (validIds.length === 0) {
      return res.json(paged([], 0, page, limit));
    }
    filter._id = { $in: validIds };
  }
  if (req.query.city) filter.city = req.query.city;
  if (req.query.type) filter.type = req.query.type;
  if (req.query.q) filter.name = new RegExp(req.query.q, 'i');
  if (req.query.minPrice || req.query.maxPrice) {
    filter.priceStarting = {};
    if (req.query.minPrice) filter.priceStarting.$gte = Number(req.query.minPrice);
    if (req.query.maxPrice) filter.priceStarting.$lte = Number(req.query.maxPrice);
  }
  if (req.query.minCapacity) filter.capacityMax = { $gte: Number(req.query.minCapacity) };
  if (req.query.maxCapacity) filter.capacityMin = { $lte: Number(req.query.maxCapacity) };
  if (req.query.amenities) {
    const list = String(req.query.amenities)
      .split(',')
      .map((a) => a.trim())
      .filter(Boolean);
    if (list.length) filter.amenities = { $all: list };
  }
  if (req.query.featured === 'true') filter.featured = true;

  let sort = { createdAt: -1 };
  if (req.query.sort === 'price-asc') sort = { priceStarting: 1 };
  if (req.query.sort === 'price-desc') sort = { priceStarting: -1 };
  if (req.query.sort === 'capacity-desc') sort = { capacityMax: -1, rating: -1 };
  if (req.query.sort === 'popular') sort = { rating: -1, featured: -1 };
  if (req.query.sort === 'newest') sort = { createdAt: -1 };

  const [items, total] = await Promise.all([
    Venue.find(filter).sort(sort).skip(skip).limit(limit),
    Venue.countDocuments(filter),
  ]);
  res.json(paged(items, total, page, limit));
});

const getBySlug = asyncHandler(async (req, res) => {
  const venue = await Venue.findOne({ slug: req.params.slug, ...publicFilter() });
  if (!venue) {
    const err = new Error('Venue not found');
    err.statusCode = 404;
    throw err;
  }
  const similar = await Venue.find({
    _id: { $ne: venue._id },
    active: true,
    $or: [{ city: venue.city }, { type: venue.type }],
  }).limit(4);
  res.json({ venue, similar });
});

const listAdmin = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query);
  const filter = {};
  if (req.query.q) {
    filter.$or = [
      { name: new RegExp(req.query.q, 'i') },
      { city: new RegExp(req.query.q, 'i') },
    ];
  }
  if (req.query.type) filter.type = req.query.type;
  const [items, total] = await Promise.all([
    Venue.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Venue.countDocuments(filter),
  ]);
  res.json(paged(items, total, page, limit));
});

const getAdmin = asyncHandler(async (req, res) => {
  const venue = await Venue.findById(req.params.id);
  if (!venue) {
    const err = new Error('Venue not found');
    err.statusCode = 404;
    throw err;
  }
  res.json(venue);
});

const create = asyncHandler(async (req, res) => {
  const data = { ...req.body };
  if (typeof data.amenities === 'string') {
    try {
      data.amenities = JSON.parse(data.amenities);
    } catch {
      data.amenities = data.amenities.split(',').map((s) => s.trim());
    }
  }
  if (typeof data.faqs === 'string') {
    try {
      data.faqs = JSON.parse(data.faqs);
    } catch {
      data.faqs = [];
    }
  }
  data.slug = await uniqueSlug(Venue, data.name);
  if (req.files?.length) {
    data.images = await uploadMany(req.files);
  }
  const venue = await Venue.create(data);
  res.status(201).json(venue);
});

const update = asyncHandler(async (req, res) => {
  const venue = await Venue.findById(req.params.id);
  if (!venue) {
    const err = new Error('Venue not found');
    err.statusCode = 404;
    throw err;
  }
  const data = { ...req.body };
  if (typeof data.amenities === 'string') {
    try {
      data.amenities = JSON.parse(data.amenities);
    } catch {
      data.amenities = data.amenities.split(',').map((s) => s.trim());
    }
  }
  if (typeof data.faqs === 'string') {
    try {
      data.faqs = JSON.parse(data.faqs);
    } catch {
      /* keep */
    }
  }
  if (data.name && data.name !== venue.name) {
    data.slug = await uniqueSlug(Venue, data.name, venue._id);
  }
  Object.assign(venue, data);
  if (req.files?.length) {
    const extra = await uploadMany(req.files);
    venue.images = [...(venue.images || []), ...extra];
  }
  await venue.save();
  res.json(venue);
});

const remove = asyncHandler(async (req, res) => {
  const venue = await Venue.findById(req.params.id);
  if (!venue) {
    const err = new Error('Venue not found');
    err.statusCode = 404;
    throw err;
  }
  for (const img of venue.images || []) {
    await destroyImage(img.publicId);
  }
  await venue.deleteOne();
  res.json({ message: 'Venue deleted' });
});

const deleteImage = asyncHandler(async (req, res) => {
  const venue = await Venue.findById(req.params.id);
  if (!venue) {
    const err = new Error('Venue not found');
    err.statusCode = 404;
    throw err;
  }
  const img = venue.images.id(req.params.imageId);
  if (!img) {
    const err = new Error('Image not found');
    err.statusCode = 404;
    throw err;
  }
  await destroyImage(img.publicId);
  img.deleteOne();
  await venue.save();
  res.json(venue);
});

const toggle = asyncHandler(async (req, res) => {
  const venue = await Venue.findById(req.params.id);
  if (!venue) {
    const err = new Error('Venue not found');
    err.statusCode = 404;
    throw err;
  }
  if (typeof req.body.featured === 'boolean') venue.featured = req.body.featured;
  if (typeof req.body.active === 'boolean') venue.active = req.body.active;
  await venue.save();
  res.json(venue);
});

const reorderImages = asyncHandler(async (req, res) => {
  const venue = await Venue.findById(req.params.id);
  if (!venue) {
    const err = new Error('Venue not found');
    err.statusCode = 404;
    throw err;
  }
  const current = [...(venue.images || [])];
  const { coverImageId, imageIds } = req.body || {};

  if (coverImageId) {
    const idx = current.findIndex((img) => String(img._id) === String(coverImageId));
    if (idx === -1) {
      const err = new Error('Image not found');
      err.statusCode = 404;
      throw err;
    }
    if (idx > 0) {
      const [picked] = current.splice(idx, 1);
      venue.images = [picked, ...current];
      await venue.save();
    }
    return res.json(venue);
  }

  if (Array.isArray(imageIds) && imageIds.length > 0) {
    const byId = new Map(current.map((img) => [String(img._id), img]));
    const next = [];
    const seen = new Set();
    for (const id of imageIds) {
      const key = String(id);
      if (byId.has(key) && !seen.has(key)) {
        next.push(byId.get(key));
        seen.add(key);
      }
    }
    for (const img of current) {
      const key = String(img._id);
      if (!seen.has(key)) next.push(img);
    }
    venue.images = next;
    await venue.save();
  }

  return res.json(venue);
});

const matchVenues = asyncHandler(async (req, res) => {
  const allVenues = await Venue.find(publicFilter()).lean();
  if (!allVenues.length) {
    return res.json({ matches: [], emptyDb: true, fallbackUsed: false });
  }

  const city = String(req.query.city || '').trim();
  const type = String(req.query.type || '').trim();
  const guestsMin = Number(req.query.guestsMin || 0);
  const guestsMax = Number(req.query.guestsMax || 0);
  const budgetMaxRaw = req.query.budgetMax;
  const budgetMax =
    budgetMaxRaw && budgetMaxRaw !== 'Infinity' && Number.isFinite(Number(budgetMaxRaw))
      ? Number(budgetMaxRaw)
      : Infinity;
  const selectedAmenities = String(req.query.amenities || '')
    .split(',')
    .map((a) => a.trim())
    .filter(Boolean);

  const scoreOne = (v) => {
    let earned = 0;
    let possible = 0;
    const reasons = [];
    let strictMatches = 0;
    let strictCriteria = 0;

    if (city) {
      strictCriteria += 1;
      possible += 30;
      if (v.city && v.city.toLowerCase() === city.toLowerCase()) {
        earned += 30;
        strictMatches += 1;
        reasons.push(`Located in ${v.city}`);
      }
    } else {
      possible += 25;
      earned += 25;
    }

    if (guestsMin > 0 || guestsMax > 0) {
      strictCriteria += 1;
      possible += 25;
      const gMin = guestsMin || 1;
      const gMax = guestsMax || 2000;
      const capMin = Number(v.capacityMin || 0);
      const capMax = Number(v.capacityMax || 1000);
      if (capMax >= gMin && capMin <= gMax) {
        earned += 25;
        strictMatches += 1;
        reasons.push(`Fits ${capMin}–${capMax} guests`);
      } else if (capMax >= Math.round(gMin * 0.75) && capMin <= Math.round(gMax * 1.25)) {
        earned += 14;
        reasons.push(`Capacity ${capMin}–${capMax} guests`);
      }
    }

    if (Number.isFinite(budgetMax) && budgetMax > 0) {
      possible += 20;
      const price = Number(v.priceStarting || 0);
      if (price > 0 && price <= budgetMax) {
        earned += 20;
        reasons.push('Fits budget range');
      } else if (price === 0) {
        earned += 12;
        reasons.push('Custom pricing available');
      } else if (price <= budgetMax * 1.25) {
        earned += 8;
      }
    }

    if (type) {
      strictCriteria += 1;
      possible += 15;
      if (v.type === type) {
        earned += 15;
        strictMatches += 1;
        reasons.push(v.type === 'fort-heritage-resort' ? 'Royal Heritage' : 'City Hotel');
      }
    } else {
      possible += 15;
      earned += 15;
    }

    if (selectedAmenities.length > 0) {
      strictCriteria += 1;
      possible += 20;
      const venueAmenities = new Set((v.amenities || []).map((a) => String(a).toLowerCase()));
      const hits = selectedAmenities.filter((a) => venueAmenities.has(a.toLowerCase()));
      if (hits.length > 0) {
        earned += Math.round((hits.length / selectedAmenities.length) * 20);
        if (hits.length === selectedAmenities.length) strictMatches += 1;
        reasons.push(`Has ${hits.slice(0, 2).join(' & ')}`);
      }
    }

    if (reasons.length < 2 && v.rooms) {
      reasons.push(`${v.rooms} guest rooms`);
    }
    if (reasons.length < 2 && v.city) {
      reasons.push(v.city);
    }

    const qualityBoost =
      (Array.isArray(v.images) && v.images.length > 1 ? 2 : 0) +
      (v.featured ? 1.5 : 0) +
      ((Number(v.rating) || 4.5) / 5) * 1.5;

    const rawPct = possible > 0 ? Math.round((earned / possible) * 100) : 85;
    const matchPercent = Math.min(99, Math.max(48, rawPct));

    return {
      venue: v,
      score: earned + qualityBoost,
      matchPercent,
      reasons: reasons.slice(0, 3),
      allStrictMatched: strictCriteria === 0 || strictMatches === strictCriteria,
    };
  };

  const scored = allVenues.map(scoreOne).sort((a, b) => b.score - a.score);
  const hasAnyExact = scored.some((item) => item.allStrictMatched);
  const top3 = scored.slice(0, 3);

  res.json({
    matches: top3,
    emptyDb: false,
    fallbackUsed: !hasAnyExact,
  });
});

module.exports = {
  listPublic,
  getBySlug,
  matchVenues,
  listAdmin,
  getAdmin,
  create,
  update,
  remove,
  deleteImage,
  reorderImages,
  toggle,
};
