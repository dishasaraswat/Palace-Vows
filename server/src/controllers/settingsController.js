const Settings = require('../models/Settings');
const asyncHandler = require('../utils/asyncHandler');

async function getSingleton() {
  let s = await Settings.findOne();
  if (!s) s = await Settings.create({});
  return s;
}

const getPublic = asyncHandler(async (_req, res) => {
  res.json(await getSingleton());
});

const update = asyncHandler(async (req, res) => {
  const s = await getSingleton();
  const { phone, email, address, whatsapp, socials, mapEmbed, googleFormUrl, googleFormTitle } = req.body;
  if (phone !== undefined) s.phone = phone;
  if (email !== undefined) s.email = email;
  if (address !== undefined) s.address = address;
  if (whatsapp !== undefined) s.whatsapp = whatsapp;
  if (mapEmbed !== undefined) s.mapEmbed = mapEmbed;
  if (googleFormTitle !== undefined) s.googleFormTitle = String(googleFormTitle).trim();
  if (googleFormUrl !== undefined) {
    const trimmedUrl = String(googleFormUrl).trim();
    if (trimmedUrl && !/^https:\/\/docs\.google\.com\/forms(\/|$)/i.test(trimmedUrl)) {
      const err = new Error('Google Form URL must start with https://docs.google.com/forms');
      err.statusCode = 400;
      throw err;
    }
    s.googleFormUrl = trimmedUrl;
  }
  if (socials) {
    const currentSocials = s.socials?.toObject ? s.socials.toObject() : s.socials || {};
    s.socials = { ...currentSocials, ...socials };
  }
  await s.save();
  res.json(s);
});

module.exports = { getPublic, update };
