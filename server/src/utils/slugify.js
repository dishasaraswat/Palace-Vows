const slugifyLib = require('slugify');

function makeSlug(text) {
  return slugifyLib(String(text || ''), { lower: true, strict: true, trim: true });
}

async function uniqueSlug(Model, text, excludeId) {
  const base = makeSlug(text) || 'item';
  let slug = base;
  let i = 1;
  const query = { slug };
  if (excludeId) query._id = { $ne: excludeId };
  while (await Model.findOne(query)) {
    slug = `${base}-${i++}`;
    query.slug = slug;
  }
  return slug;
}

module.exports = { makeSlug, uniqueSlug };
