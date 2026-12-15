const mongoose = require('mongoose');

const blogPostSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    coverImage: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },
    excerpt: { type: String, default: '' },
    content: { type: String, required: true },
    category: { type: String, default: 'Planning', trim: true },
    tags: [{ type: String, trim: true }],
    author: { type: String, default: 'Colors Events Desk', trim: true },
    published: { type: Boolean, default: false },
    publishedAt: { type: Date },
    seoTitle: { type: String, default: '' },
    seoDescription: { type: String, default: '' },
  },
  { timestamps: true }
);

blogPostSchema.index({ title: 'text', excerpt: 'text', content: 'text', category: 'text' });

module.exports = mongoose.model('BlogPost', blogPostSchema);
