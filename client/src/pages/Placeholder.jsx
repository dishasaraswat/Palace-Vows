import { Helmet } from 'react-helmet-async';

export default function Placeholder({ title }) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-20">
      <Helmet>
        <title>{title} · Colors Events</title>
      </Helmet>
      <h1 className="font-playfair text-4xl text-maroon">{title}</h1>
      <p className="mt-3 text-wine/70">This page is wired and will fill in the next phase.</p>
    </div>
  );
}
