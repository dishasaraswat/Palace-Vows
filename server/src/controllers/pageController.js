const Page = require('../models/Page');
const asyncHandler = require('../utils/asyncHandler');
const { makeSlug } = require('../utils/slugify');
const { uploadBuffer, destroyImage } = require('../utils/upload');

const getPublic = asyncHandler(async (req, res) => {
  const slug = String(req.params.slug || '').toLowerCase();
  const page = await Page.findOne({ slug, active: true });
  if (!page) {
    const err = new Error('Page not found');
    err.statusCode = 404;
    throw err;
  }
  res.json(page);
});

const listAdmin = asyncHandler(async (_req, res) => {
  const items = await Page.find().sort({ slug: 1 });
  res.json(items);
});

const getAdmin = asyncHandler(async (req, res) => {
  const page = await Page.findById(req.params.id);
  if (!page) {
    const err = new Error('Page not found');
    err.statusCode = 404;
    throw err;
  }
  res.json(page);
});

const create = asyncHandler(async (req, res) => {
  const title = (req.body.title || '').trim();
  const slug = makeSlug(req.body.slug || title);
  if (!title || !slug) {
    const err = new Error('Title and slug are required');
    err.statusCode = 400;
    throw err;
  }
  const exists = await Page.findOne({ slug });
  if (exists) {
    const err = new Error('A page with this slug already exists');
    err.statusCode = 400;
    throw err;
  }
  const data = {
    slug,
    title,
    content: req.body.content || '',
    seoTitle: req.body.seoTitle || '',
    seoDescription: req.body.seoDescription || '',
    active: req.body.active === undefined ? true : req.body.active === 'true' || req.body.active === true,
  };
  if (req.file) {
    data.heroImage = await uploadBuffer(req.file);
  }
  const page = await Page.create(data);
  res.status(201).json(page);
});

const update = asyncHandler(async (req, res) => {
  const page = await Page.findById(req.params.id);
  if (!page) {
    const err = new Error('Page not found');
    err.statusCode = 404;
    throw err;
  }
  if (req.body.title !== undefined) page.title = String(req.body.title).trim();
  if (req.body.slug !== undefined) {
    const nextSlug = makeSlug(req.body.slug);
    if (nextSlug && nextSlug !== page.slug) {
      const taken = await Page.findOne({ slug: nextSlug, _id: { $ne: page._id } });
      if (taken) {
        const err = new Error('Slug already in use');
        err.statusCode = 400;
        throw err;
      }
      page.slug = nextSlug;
    }
  }
  if (req.body.content !== undefined) page.content = req.body.content;
  if (req.body.seoTitle !== undefined) page.seoTitle = req.body.seoTitle;
  if (req.body.seoDescription !== undefined) page.seoDescription = req.body.seoDescription;
  if (req.body.active !== undefined) {
    page.active = req.body.active === true || req.body.active === 'true';
  }
  if (req.file) {
    if (page.heroImage?.publicId) {
      await destroyImage(page.heroImage.publicId);
    }
    page.heroImage = await uploadBuffer(req.file);
  }
  await page.save();
  res.json(page);
});

module.exports = { getPublic, listAdmin, getAdmin, create, update };
