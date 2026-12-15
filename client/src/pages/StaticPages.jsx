import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Spinner from '../components/Spinner';
import { sanitizeRichContent } from '../utils/sanitizeRichContent';
import AboutUs from './AboutUs';

function DynamicStaticPage({ slug, fallbackTitle, fallbackContent }) {
  const [page, setPage] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/pages/${slug}`)
      .then((r) => setPage(r.data))
      .catch(() => setPage(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <Spinner />;

  const title = page?.title || fallbackTitle;
  const html = sanitizeRichContent(page?.content || fallbackContent);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <Helmet>
        <title>{page?.seoTitle || `${title} · Colors Events`}</title>
        {page?.seoDescription && <meta name="description" content={page.seoDescription} />}
      </Helmet>
      <h1 className="font-playfair text-4xl text-maroon">{title}</h1>
      <div
        className="mt-6 space-y-4 leading-relaxed text-wine/80 [&_h2]:pt-2 [&_h2]:font-playfair [&_h2]:text-2xl [&_h2]:text-maroon [&_h3]:font-playfair [&_h3]:text-xl [&_h3]:text-maroon [&_li]:ml-5 [&_li]:list-disc [&_a]:text-maroon [&_a]:underline"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}

export function About() {
  return <AboutUs />;
}

export function Privacy() {
  return (
    <DynamicStaticPage
      slug="privacy"
      fallbackTitle="Privacy Policy"
      fallbackContent="<p>We store your name, email, phone, wishlist, and enquiries to run this website. We do not sell lists.</p><p>Images you upload for vendor applications are kept for review. You may email us to request deletion.</p>"
    />
  );
}

export function Terms() {
  return (
    <DynamicStaticPage
      slug="terms"
      fallbackTitle="Terms & Conditions"
      fallbackContent="<p>Listings are informational. Final prices, alcohol permissions, and date holds are confirmed by each venue or vendor. Colors Events is not a party to your contract unless we say so in writing.</p>"
    />
  );
}

export function NotFound() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center">
      <Helmet>
        <title>Page Not Found · Colors Events</title>
      </Helmet>
      <h1 className="font-playfair text-4xl text-maroon">Lost in the courtyard</h1>
      <p className="mt-4 text-wine/80">This page is not on the map.</p>
      <Link className="btn-primary mt-6 inline-flex" to="/">
        Back home
      </Link>
    </div>
  );
}
