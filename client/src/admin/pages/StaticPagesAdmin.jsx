import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { mediaUrl, onImgError } from '../../api/axios';
import EmptyState from '../../components/EmptyState';
import Spinner from '../../components/Spinner';

const empty = {
  slug: '',
  title: '',
  content: '',
  seoTitle: '',
  seoDescription: '',
  active: true,
};

export default function StaticPagesAdmin() {
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [currentHero, setCurrentHero] = useState('');
  const [file, setFile] = useState(null);
  const [form, setForm] = useState(empty);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const r = await api.get('/pages/admin');
      setPages(Array.isArray(r.data) ? r.data : []);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load static pages');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const closeModal = () => {
    setModalOpen(false);
    setEditing(null);
    setCurrentHero('');
    setFile(null);
    setForm(empty);
  };

  const openNew = () => {
    setEditing(null);
    setCurrentHero('');
    setFile(null);
    setForm(empty);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p._id);
    setCurrentHero(p.heroImage?.url || '');
    setFile(null);
    setForm({
      slug: p.slug || '',
      title: p.title || '',
      content: p.content || '',
      seoTitle: p.seoTitle || '',
      seoDescription: p.seoDescription || '',
      active: p.active !== false,
    });
    setModalOpen(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error('Page title is required');
      return;
    }
    if (!form.slug.trim()) {
      toast.error('Page slug is required');
      return;
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('title', form.title.trim());
      fd.append('slug', form.slug.trim().toLowerCase());
      fd.append('content', form.content);
      fd.append('seoTitle', form.seoTitle.trim());
      fd.append('seoDescription', form.seoDescription.trim());
      fd.append('active', String(!!form.active));
      if (file) fd.append('heroImage', file);

      if (editing) {
        await api.put(`/pages/admin/${editing}`, fd);
        toast.success('Page updated');
      } else {
        await api.post('/pages/admin', fd);
        toast.success('Page created');
      }
      closeModal();
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-playfair text-3xl text-maroon">Static Pages</h1>
          <p className="mt-1 text-sm text-wine/70">
            Manage content, hero images, and SEO metadata for About Us, Privacy, and Terms.
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={openNew}>
          + New page
        </button>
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
      ) : pages.length === 0 ? (
        <div className="mt-4">
          <EmptyState title="No static pages yet" text="Create your first static page." />
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-2xl bg-white p-4 shadow-card">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="text-wine/70">
                <th className="py-2">Page</th>
                <th>Slug</th>
                <th>Status</th>
                <th>Updated</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {pages.map((p) => (
                <tr key={p._id} className="border-t align-middle">
                  <td className="py-3 pr-3">
                    <div className="flex items-center gap-3">
                      {p.heroImage?.url && (
                        <img
                          src={mediaUrl(p.heroImage.url)}
                          alt={p.title}
                          onError={onImgError}
                          className="h-11 w-16 rounded-lg object-cover"
                        />
                      )}
                      <div>
                        <p className="font-medium text-maroon">{p.title}</p>
                        {p.seoTitle && <p className="text-xs text-wine/60">{p.seoTitle}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 pr-3 font-mono text-xs text-wine/80">/{p.slug}</td>
                  <td className="py-3 pr-3">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        p.active ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-maroon'
                      }`}
                    >
                      {p.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3 pr-3 text-xs text-wine/70">
                    {p.updatedAt ? new Date(p.updatedAt).toLocaleDateString() : '—'}
                  </td>
                  <td className="whitespace-nowrap py-3 text-right">
                    <button type="button" className="text-maroon hover:underline" onClick={() => openEdit(p)}>
                      Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-card">
            <div className="flex items-center justify-between">
              <h2 className="font-playfair text-2xl text-maroon">
                {editing ? 'Edit static page' : 'New static page'}
              </h2>
              <button
                type="button"
                className="text-sm text-wine/70 hover:text-maroon"
                onClick={closeModal}
              >
                Close
              </button>
            </div>

            <form noValidate onSubmit={submit} className="mt-4 grid gap-3">
              <div className="grid gap-3 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-wine/70">Title</label>
                  <input
                    required
                    placeholder="About Colors Events"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-wine/70">Slug</label>
                  <input
                    required
                    placeholder="about-us"
                    value={form.slug}
                    onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-wine/70">
                  Content (supports basic HTML or Markdown; sanitized on display)
                </label>
                <textarea
                  rows={8}
                  placeholder="Write page content…"
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                />
              </div>

              <div className="grid gap-3 md:grid-cols-2">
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
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-wine/70">Hero Image</label>
                {currentHero && (
                  <img
                    src={mediaUrl(currentHero)}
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

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="w-auto"
                  checked={!!form.active}
                  onChange={(e) => setForm({ ...form, active: e.target.checked })}
                />
                Active
              </label>

              <div className="mt-2 flex justify-end gap-2">
                <button type="button" className="btn-outline" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? 'Saving…' : editing ? 'Update page' : 'Create page'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
