const BlogPost = require('../models/BlogPost');
const asyncHandler = require('../utils/asyncHandler');
const { uniqueSlug } = require('../utils/slugify');
const { paginate, paged } = require('../utils/paginate');
const { uploadBuffer, destroyImage } = require('../utils/upload');

function parseTags(raw) {
  if (Array.isArray(raw)) return raw.map((t) => String(t).trim()).filter(Boolean);
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.map((t) => String(t).trim()).filter(Boolean);
    } catch {
      /* fallback comma split */
    }
    return raw
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
  }
  return [];
}

const listPublic = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query);
  const filter = { published: true };
  if (req.query.category) filter.category = req.query.category;
  if (req.query.q) {
    const rx = new RegExp(req.query.q, 'i');
    filter.$or = [{ title: rx }, { excerpt: rx }, { category: rx }, { tags: rx }];
  }

  const [items, total, categories] = await Promise.all([
    BlogPost.find(filter)
      .sort({ publishedAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    BlogPost.countDocuments(filter),
    BlogPost.distinct('category', { published: true }),
  ]);

  res.json({
    ...paged(items, total, page, limit),
    categories: categories.filter(Boolean).sort(),
  });
});

const getBySlug = asyncHandler(async (req, res) => {
  const post = await BlogPost.findOne({ slug: req.params.slug, published: true });
  if (!post) {
    const err = new Error('Blog post not found');
    err.statusCode = 404;
    throw err;
  }
  let related = await BlogPost.find({
    _id: { $ne: post._id },
    published: true,
    $or: [{ category: post.category }, { tags: { $in: post.tags || [] } }],
  })
    .sort({ publishedAt: -1, createdAt: -1 })
    .limit(3);

  if (related.length < 3) {
    const excludeIds = [post._id, ...related.map((r) => r._id)];
    const extra = await BlogPost.find({
      _id: { $nin: excludeIds },
      published: true,
    })
      .sort({ publishedAt: -1, createdAt: -1 })
      .limit(3 - related.length);
    related = [...related, ...extra];
  }

  res.json({ post, related });
});

const listAdmin = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query);
  const filter = {};
  if (req.query.category) filter.category = req.query.category;
  if (req.query.published === 'true') filter.published = true;
  if (req.query.published === 'false') filter.published = false;
  if (req.query.q) {
    const rx = new RegExp(req.query.q, 'i');
    filter.$or = [{ title: rx }, { excerpt: rx }, { category: rx }, { author: rx }];
  }
  const [items, total] = await Promise.all([
    BlogPost.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    BlogPost.countDocuments(filter),
  ]);
  res.json(paged(items, total, page, limit));
});

const getAdmin = asyncHandler(async (req, res) => {
  const post = await BlogPost.findById(req.params.id);
  if (!post) {
    const err = new Error('Blog post not found');
    err.statusCode = 404;
    throw err;
  }
  res.json(post);
});

const create = asyncHandler(async (req, res) => {
  const title = (req.body.title || '').trim();
  const content = (req.body.content || '').trim();
  if (!title || !content) {
    const err = new Error('Title and content are required');
    err.statusCode = 400;
    throw err;
  }
  const published = req.body.published === true || req.body.published === 'true';
  const slug = await uniqueSlug(BlogPost, req.body.slug || title);
  const data = {
    title,
    slug,
    excerpt: req.body.excerpt || '',
    content,
    category: (req.body.category || 'Planning').trim(),
    tags: parseTags(req.body.tags),
    author: (req.body.author || 'Colors Events Desk').trim(),
    published,
    publishedAt: published ? new Date() : undefined,
    seoTitle: req.body.seoTitle || '',
    seoDescription: req.body.seoDescription || '',
  };
  if (req.file) {
    data.coverImage = await uploadBuffer(req.file);
  }
  const post = await BlogPost.create(data);
  res.status(201).json(post);
});

const update = asyncHandler(async (req, res) => {
  const post = await BlogPost.findById(req.params.id);
  if (!post) {
    const err = new Error('Blog post not found');
    err.statusCode = 404;
    throw err;
  }
  if (req.body.title !== undefined) {
    const nextTitle = String(req.body.title).trim();
    if (!nextTitle) {
      const err = new Error('Title is required');
      err.statusCode = 400;
      throw err;
    }
    if (nextTitle !== post.title && !req.body.slug) {
      post.slug = await uniqueSlug(BlogPost, nextTitle, post._id);
    }
    post.title = nextTitle;
  }
  if (req.body.slug !== undefined && String(req.body.slug).trim()) {
    post.slug = await uniqueSlug(BlogPost, req.body.slug, post._id);
  }
  if (req.body.excerpt !== undefined) post.excerpt = req.body.excerpt;
  if (req.body.content !== undefined) post.content = req.body.content;
  if (req.body.category !== undefined) post.category = String(req.body.category).trim() || 'Planning';
  if (req.body.tags !== undefined) post.tags = parseTags(req.body.tags);
  if (req.body.author !== undefined) post.author = String(req.body.author).trim() || 'Colors Events Desk';
  if (req.body.seoTitle !== undefined) post.seoTitle = req.body.seoTitle;
  if (req.body.seoDescription !== undefined) post.seoDescription = req.body.seoDescription;
  if (req.body.published !== undefined) {
    const nextPub = req.body.published === true || req.body.published === 'true';
    if (nextPub && !post.publishedAt) post.publishedAt = new Date();
    post.published = nextPub;
  }
  if (req.file) {
    if (post.coverImage?.publicId) {
      await destroyImage(post.coverImage.publicId);
    }
    post.coverImage = await uploadBuffer(req.file);
  }
  await post.save();
  res.json(post);
});

const togglePublish = asyncHandler(async (req, res) => {
  const post = await BlogPost.findById(req.params.id);
  if (!post) {
    const err = new Error('Blog post not found');
    err.statusCode = 404;
    throw err;
  }
  const nextPub =
    typeof req.body.published === 'boolean' ? req.body.published : !post.published;
  post.published = nextPub;
  if (nextPub && !post.publishedAt) {
    post.publishedAt = new Date();
  }
  await post.save();
  res.json(post);
});

const remove = asyncHandler(async (req, res) => {
  const post = await BlogPost.findById(req.params.id);
  if (!post) {
    const err = new Error('Blog post not found');
    err.statusCode = 404;
    throw err;
  }
  if (post.coverImage?.publicId) {
    await destroyImage(post.coverImage.publicId);
  }
  await post.deleteOne();
  res.json({ message: 'Blog post deleted' });
});

module.exports = {
  listPublic,
  getBySlug,
  listAdmin,
  getAdmin,
  create,
  update,
  togglePublish,
  remove,
};
