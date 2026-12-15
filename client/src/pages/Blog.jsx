import { useCallback, useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import EmptyState from '../components/EmptyState';
import LazyImage from '../components/LazyImage';
import Pagination from '../components/Pagination';
import Spinner from '../components/Spinner';

const HERO_IMG = 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1600&q=80';

export default function Blog() {
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], page: 1, pages: 1, total: 0, categories: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const r = await api.get('/blog', {
        params: {
          q: q || undefined,
          category: category || undefined,
          page,
          limit: 6,
        },
      });
      setData(r.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load journal stories');
    } finally {
      setLoading(false);
    }
  }, [q, category, page]);

  useEffect(() => {
    load();
  }, [load]);

  const categories = data.categories || [];

  return (
    <div>
      <Helmet>
        <title>Wedding Journal & Blog · Colors Events</title>
        <meta
          name="description"
          content="Stories, venue guides, budgeting advice, and destination wedding planning checklists across Rajasthan."
        />
      </Helmet>

      <section className="relative overflow-hidden bg-wine text-cream">
        <div className="absolute inset-0 opacity-25">
          <LazyImage src={HERO_IMG} alt="Colors Events Journal" className="h-full w-full object-cover" />
        </div>
        <div className="relative mx-auto max-w-5xl px-4 pb-16 pt-28 text-center">
          <p className="text-xs uppercase tracking-[0.35em] text-gold">THE JOURNAL</p>
          <h1 className="mt-3 font-playfair text-4xl md:text-5xl">Rajasthan Wedding Notes</h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-cream/80 md:text-base">
            Curated guides on Jaipur courtyards, Udaipur lakeside palaces, checklists, and calm budgeting.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setCategory('');
                setPage(1);
              }}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                category === ''
                  ? 'bg-maroon text-cream'
                  : 'border border-gold/50 bg-white text-wine hover:bg-blush'
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setCategory(cat);
                  setPage(1);
                }}
                className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                  category === cat
                    ? 'bg-maroon text-cream'
                    : 'border border-gold/50 bg-white text-wine hover:bg-blush'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <input
            className="max-w-xs"
            placeholder="Search articles…"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
          />
        </div>

        {error && (
          <div className="mt-6 flex items-center justify-between rounded-2xl border border-maroon/30 bg-white p-4 text-sm text-maroon">
            <span>{error}</span>
            <button type="button" className="btn-outline px-4 py-1.5 text-xs" onClick={load}>
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <Spinner />
        ) : data.items.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              title="No articles found"
              text="Try selecting another category or clearing your search."
            />
          </div>
        ) : (
          <>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.items.map((post) => (
                <article key={post._id} className="card flex flex-col">
                  <Link to={`/blog/${post.slug}`} className="block overflow-hidden">
                    <LazyImage
                      src={post.coverImage?.url}
                      alt={post.title}
                      className="h-52 w-full object-cover transition duration-500 hover:scale-105"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2 text-xs text-wine/65">
                      <span className="rounded-full bg-blush px-2.5 py-0.5 font-medium text-maroon">
                        {post.category || 'Planning'}
                      </span>
                      <span>
                        {new Date(post.publishedAt || post.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <h2 className="mt-3 font-playfair text-xl text-maroon">
                      <Link to={`/blog/${post.slug}`} className="hover:underline">
                        {post.title}
                      </Link>
                    </h2>
                    <p className="mt-2 line-clamp-3 flex-1 text-sm text-wine/75">{post.excerpt}</p>
                    <Link
                      to={`/blog/${post.slug}`}
                      className="mt-4 inline-flex items-center text-sm font-medium text-maroon hover:text-gold"
                    >
                      Read more →
                    </Link>
                  </div>
                </article>
              ))}
            </div>
            <Pagination page={data.page} pages={data.pages} onPage={setPage} />
          </>
        )}
      </div>
    </div>
  );
}
