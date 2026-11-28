import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';

function Wrap({ title, children }) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <Helmet>
        <title>{title} · Colors Events</title>
      </Helmet>
      <h1 className="font-playfair text-4xl text-maroon">{title}</h1>
      <div className="prose mt-6 max-w-none space-y-4 text-wine/80">{children}</div>
    </div>
  );
}

export function About() {
  return (
    <Wrap title="About Colors Events">
      <p>
        Colors Events is a Jaipur-born desk that helps families find hotels, forts, and heritage resorts only in
        Rajasthan. We also introduce photographers and wedding-favour makers who work in the same cities.
      </p>
      <p>Our tagline is Plan • Cherish — because the week should feel considered, not crowded.</p>
    </Wrap>
  );
}

export function Privacy() {
  return (
    <Wrap title="Privacy">
      <p>We store your name, email, phone, wishlist, and enquiries to run this website. We do not sell lists.</p>
      <p>Images you upload for vendor applications are kept for review. You may email us to request deletion.</p>
    </Wrap>
  );
}

export function Terms() {
  return (
    <Wrap title="Terms">
      <p>
        Listings are informational. Final prices, alcohol permissions, and date holds are confirmed by each venue or
        vendor. Colors Events is not a party to your contract unless we say so in writing.
      </p>
    </Wrap>
  );
}

export function NotFound() {
  return (
    <Wrap title="Lost in the courtyard">
      <p>This page is not on the map.</p>
      <Link className="btn-primary mt-4 inline-flex" to="/">
        Back home
      </Link>
    </Wrap>
  );
}
