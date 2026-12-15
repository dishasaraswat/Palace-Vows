import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { mediaUrl, onImgError } from '../../api/axios';
import EmptyState from '../../components/EmptyState';
import Pagination from '../../components/Pagination';
import Spinner from '../../components/Spinner';
import ConfirmDialog from '../ConfirmDialog';

const empty = {
  title: '',
  slug: '',
  category: 'Planning',
  author: 'Colors Events Desk',
  tags: '',
  excerpt: '',
  content: '',
  published: false,
  seoTitle: '',
  seoDescription: '',
};

const CATEGORIES = ['Venues', 'Destinations', 'Planning', 'Budget', 'Vendors'];

export default function BlogAdmin() {
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], page: 1, pages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [currentCover, setCurrentCover] = useState('');
  const [file, setFile] = useState(null);
  const [form, setForm] = useState(empty);
  const [del, setDel] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const r = await api.get('/blog/admin', {
        params: {
          q: q || undefined,
          category: category || undefined,
          page,
          limit: 10,
        },
      });
      setData(r.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load blog posts');
    } finally {
      setLoading(false);
    }
  }, [q, category, page]);

  useEffect(() => {
    load();
  }, [load]);

  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
    setCurrentCover('');
    setFile(null);
    setForm(empty);
  };

  const openNew = () => {
    setEditing(null);
    setCurrentCover('');
    setFile(null);
    setForm(empty);
    setModalOpen(true);
  };

  const openEdit = (post) => {
    setEditing(post._id);
    setCurrentCover(post.coverImage?.url || '');
    setFile(null);
    setForm({
      title: post.title || '',
      slug: post.slug || '',
      category: post.category || 'Planning',
      author: post.author || 'Colors Events Desk',
      tags: (post.tags || []).join(', '),
      excerpt: post.excerpt || '',
      content: post.content || '',
      published: !!post.published,
      seoTitle: post.seoTitle || '',
      seoDescription: post.seoDescription || '',
    });
    setModalOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error('Post title is required');
      return;
    }
    if (!form.content.trim()) {
      toast.error('Post content is required');
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title.trim());
      if (form.slug.trim()) fd.append('slug', form.slug.trim());
      fd.append('category', form.category.trim() || 'Planning');
      fd.append('author', form.author.trim() || 'Colors Events Desk');
      fd.append('tags', form.tags);
      fd.append('excerpt', form.excerpt.trim());
      fd.append('content', form.content);
      fd.append('published', String(!!form.published));
      fd.append('seoTitle', form.seoTitle.trim());
      fd.append('seoDescription', form.seoDescription.trim());
      if (file) fd.append('coverImage', file);

      if (editing) {
        await api.put(`/blog/admin/${editing}`, fd);
        toast.success('Blog post updated');
      } else {
        await api.post('/blog/admin', fd);
        toast.success('Blog post created');
      }
      closeModal();
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (post) => {
    try {
      await api.patch(`/blog/admin/${post._id}/publish`, { published: !post.published });
      toast.success(!post.published ? 'Post published' : 'Moved to draft');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Publish update failed');
    }
  };

  const remove = async () => {
    try {
      await api.delete(`/blog/admin/${del}`);
      toast.success('Blog post deleted');
      if (editing === del) closeModal();
      setDel(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-playfair text-3xl text-maroon">Blog Posts</h1>
        <button type="button" className="btn-primary" onClick={openNew}>
          + New post
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <input
          className="max-w-sm"
          placeholder="Search title, excerpt, or author"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
        />
        <select
          className="max-w-xs"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="mt-4 flex items-center justify-between rounded-2xl border border-maroon/30 bg-white p-4 text-sm text-maroon">
          <span>{error}</span>
          <button type="button" className="btn-outline px-4 py-1.5 text-xs" onClick={load}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <Spinner />
      ) : data.items.length === 0 ? (
        <div className="mt-4">
          <EmptyState title="No blog posts found" text="Write your first wedding planning story." />
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-2xl bg-white p-4 shadow-card">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-wine/70">
                <th className="py-2">Post</th>
                <th>Category</th>
                <th>Author</th>
                <th>Published</th>
                <th>Date</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {data.items.map((post) => (
                <tr key={post._id} className="border-t align-middle">
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-3">
                      {post.coverImage?.url && (
                        <img
                          src={mediaUrl(post.coverImage.url)}
                          alt={post.title}
                          onError={onImgError}
                          className="h-11 w-16 shrink-0 rounded-lg object-cover"
                        />
                      )}
                      <div>
                        <p className="font-medium text-maroon">{post.title}</p>
                        <p className="text-xs text-wine/60">/{post.slug}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-3">{post.category || 'Planning'}</td>
                  <td className="py-3 pr-3">{post.author || 'Colors Events Desk'}</td>
                  <td className="py-3 pr-3">
                    <button
                      type="button"
                      onClick={() => togglePublish(post)}
                      className={`rounded-full px-3 py-0.5 text-xs font-medium transition ${
                        post.published
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          : 'bg-gold/25 text-wine hover:bg-gold/40'
                      }`}
                    >
                      {post.published ? 'Published' : 'Draft'}
                    </button>
                  </td>
                  <td className="py-3 pr-3 text-xs text-wine/70">
                    {new Date(post.publishedAt || post.createdAt).toLocaleDateString()}
                  </td>
                  <td className="space-x-3 whitespace-nowrap py-3 text-right">
                    <button type="button" className="text-maroon hover:underline" onClick={() => openEdit(post)}>
                      Edit
                    </button>
                    <button type="button" className="text-wine hover:underline" onClick={() => setDel(post._id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={data.page} pages={data.pages} onPage={setPage} />
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-card">
            <div className="flex items-center justify-between">
              <h2 className="font-playfair text-2xl text-maroon">
                {editing ? 'Edit blog post' : 'New blog post'}
              </h2>
              <button
                type="button"
                className="text-sm text-wine/70 hover:text-maroon"
                onClick={closeModal}
              >
                Close
              </button>
            </div>

            <form noValidate onSubmit={submit} className="mt-4 grid gap-3 md:grid-cols-2">
              <div className="md:col-span-2">
                <label className="mb-1 block text-xs font-medium text-wine/70">Title</label>
                <input
                  required
                  placeholder="Top Palace Venues in Jaipur"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-wine/70">
                  Slug (auto-generated if blank)
                </label>
                <input
                  placeholder="top-palace-venues-jaipur"
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-wine/70">Category</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-wine/70">Author</label>
                <input
                  placeholder="Colors Events Desk"
                  value={form.author}
                  onChange={(e) => setForm({ ...form, author: e.target.value })}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-wine/70">Tags (comma separated)</label>
                <input
                  placeholder="Jaipur, Palaces, Checklist"
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-1 block text-xs font-medium text-wine/70">Excerpt</label>
                <textarea
                  rows={2}
                  placeholder="Short summary for the blog card…"
                  value={form.excerpt}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-1 block text-xs font-medium text-wine/70">
                  Content (supports basic HTML or Markdown)
                </label>
                <textarea
                  required
                  rows={7}
                  placeholder="Article body…"
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-wine/70">SEO Title</label>
                <input
                  placeholder="SEO title"
                  value={form.seoTitle}
                  onChange={(e) => setForm({ ...form, seoTitle: e.target.value })}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-wine/70">SEO Description</label>
                <input
                  placeholder="SEO description"
                  value={form.seoDescription}
                  onChange={(e) => setForm({ ...form, seoDescription: e.target.value })}
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-1 block text-xs font-medium text-wine/70">Cover Image</label>
                {currentCover && (
                  <img
                    src={mediaUrl(currentCover)}
                    alt=""
                    onError={onImgError}
                    className="mb-2 h-24 w-40 rounded-xl object-cover"
                  />
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                />
              </div>

              <label className="flex items-center gap-2 text-sm md:col-span-2">
                <input
                  type="checkbox"
                  className="w-auto"
                  checked={!!form.published}
                  onChange={(e) => setForm({ ...form, published: e.target.checked })}
                />
                Published
              </label>

              <div className="mt-2 flex justify-end gap-2 md:col-span-2">
                <button type="button" className="btn-outline" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : editing ? 'Update post' : 'Create post'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!del}
        title="Delete this blog post?"
        onClose={() => setDel(null)}
        onConfirm={remove}
      />
    </div>
  );
}
