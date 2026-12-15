import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Share2, User } from 'lucide-react';
import api from '../api/axios';
import EmptyState from '../components/EmptyState';
import LazyImage from '../components/LazyImage';
import Spinner from '../components/Spinner';
import { sanitizeRichContent } from '../utils/sanitizeRichContent';

export default function BlogDetail() {
  const { slug } = useParams();
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    api
      .get(`/blog/${slug}`)
      .then((r) => setPayload(r.data))
      .catch(() => setError('Article not found'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <Spinner />;
  if (error || !payload?.post) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <EmptyState title={error || 'Article not found'} text="Return to the journal to explore other stories." />
        <div className="mt-6 text-center">
          <Link to="/blog" className="btn-primary">
            Back to Blog
          </Link>
        </div>
      </div>
    );
  }

  const { post, related = [] } = payload;
  const pageUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText = encodeURIComponent(`${post.title} — Colors Events`);
  const shareUrl = encodeURIComponent(pageUrl);
  const contentHtml = sanitizeRichContent(post.content);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(pageUrl);
      toast.success('Article link copied');
    } catch {
      toast.error('Could not copy link');
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <Helmet>
        <title>{post.seoTitle || `${post.title} · Colors Events`}</title>
        <meta name="description" content={post.seoDescription || post.excerpt || post.title} />
      </Helmet>

      <Link to="/blog" className="inline-flex items-center gap-1.5 text-sm text-maroon hover:underline">
        <ArrowLeft size={16} /> Back to Journal
      </Link>

      <article className="mt-6">
        <div className="flex flex-wrap items-center gap-3 text-xs text-wine/70">
          <span className="rounded-full bg-blush px-3 py-1 font-medium text-maroon">
            {post.category || 'Planning'}
          </span>
          <span className="inline-flex items-center gap-1">
            <User size={13} /> {post.author || 'Colors Events Desk'}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar size={13} />{' '}
            {new Date(post.publishedAt || post.createdAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </span>
        </div>

        <h1 className="mt-4 font-playfair text-3xl text-maroon md:text-5xl">{post.title}</h1>
        {post.excerpt && <p className="mt-4 text-lg text-wine/75">{post.excerpt}</p>}

        <div className="mt-6 overflow-hidden rounded-2xl shadow-card">
          <LazyImage
            src={post.coverImage?.url}
            alt={post.title}
            className="max-h-[460px] w-full object-cover"
          />
        </div>

        <div
          className="mt-8 space-y-4 leading-relaxed text-wine/85 [&_h2]:pt-4 [&_h2]:font-playfair [&_h2]:text-2xl [&_h2]:text-maroon [&_h3]:pt-2 [&_h3]:font-playfair [&_h3]:text-xl [&_h3]:text-maroon [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-maroon [&_a]:text-maroon [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-gold [&_blockquote]:pl-4 [&_blockquote]:italic"
          dangerouslySetInnerHTML={{ __html: contentHtml }}
        />

        {(post.tags || []).length > 0 && (
          <div className="mt-8 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span key={tag} className="rounded-full border border-gold/40 bg-white px-3 py-1 text-xs text-wine">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Share buttons */}
        <div className="mt-8 flex flex-wrap items-center gap-3 border-y border-blush py-4">
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-maroon">
            <Share2 size={15} /> Share:
          </span>
          <button type="button" onClick={copyLink} className="btn-outline px-4 py-1.5 text-xs">
            Copy link
          </button>
          <a
            href={`https://wa.me/?text=${shareText}%20${shareUrl}`}
            target="_blank"
            rel="noreferrer"
            className="btn-outline px-4 py-1.5 text-xs"
          >
            WhatsApp
          </a>
          <a
            href={`https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`}
            target="_blank"
            rel="noreferrer"
            className="btn-outline px-4 py-1.5 text-xs"
          >
            Share on X
          </a>
        </div>
      </article>

      {/* Related posts */}
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="font-playfair text-2xl text-maroon">Related stories</h2>
          <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <Link key={item._id} to={`/blog/${item.slug}`} className="card block hover:shadow-lg">
                <LazyImage src={item.coverImage?.url} alt={item.title} className="h-40 w-full object-cover" />
                <div className="p-4">
                  <span className="text-xs text-gold">{item.category}</span>
                  <h3 className="mt-1 font-playfair text-lg text-maroon">{item.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="mt-12 rounded-2xl bg-wine p-8 text-center text-cream">
        <h2 className="font-playfair text-2xl text-gold md:text-3xl">
          Discover Royal Rajasthan Wedding Venues
        </h2>
        <p className="mt-2 text-sm text-cream/80">
          Browse handpicked hotels, forts, and heritage resorts across Jaipur, Udaipur, and Jodhpur.
        </p>
        <Link to="/venues" className="btn-primary mt-5 bg-gold text-wine hover:bg-cream">
          Browse Venues
        </Link>
      </section>
    </div>
  );
}
