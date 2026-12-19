import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Compass, Crown, HeartHandshake, ShieldCheck, Sparkles } from 'lucide-react';
import api from '../api/axios';
import LazyImage from '../components/LazyImage';
import { sanitizeRichContent } from '../utils/sanitizeRichContent';

const DEFAULT_HERO =
  'https://res.cloudinary.com/oqs0e4zm/image/upload/w_1920,q_auto,f_auto/v1797315517/colors-events/hotqyg0vbbuaycbxhk2e.webp';

const DEFAULT_STORY = `<h2>Born in Jaipur, Built for Calm Royal Celebrations</h2>
<p>Palace Vows is a Jaipur-born wedding venue and vendor curation desk dedicated exclusively to Rajasthan. From sandstone courtyards in the Pink City to lakeside palaces in Udaipur and golden forts in Jaisalmer, we help families discover spaces that feel authentic, warm, and deeply personal.</p>
<p>Our philosophy — <strong>Plan • Cherish</strong> — means every shortlist is vetted for real hospitality, multi-ceremony flow, and transparent pricing so families spend less time chasing spreadsheets and more time savouring their celebration.</p>`;

const WHY_US = [
  {
    icon: Crown,
    title: 'Rajasthan-Only Curation',
    text: 'Every listed hotel, fort, and haveli sits inside Rajasthan — curated for courtyard character, hospitality, and ceremony flow.',
  },
  {
    icon: HeartHandshake,
    title: 'Human Jaipur Desk',
    text: 'Every enquiry goes directly to our Jaipur planning desk, helping families confirm availability, room blocks, and date holds.',
  },
  {
    icon: ShieldCheck,
    title: 'Vetted Local Talent',
    text: 'Photographers and wedding-favour studios who know Rajasthan light, palace logistics, and regional craft traditions.',
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Explore Rajasthan Cities',
    text: 'Filter hotels, forts, and heritage resorts across Jaipur, Udaipur, Jodhpur, Jaisalmer, and 16+ cities.',
  },
  {
    step: '02',
    title: 'Compare & Shortlist',
    text: 'Save favourites to your wishlist and compare capacity, room count, per-plate rates, and amenities side by side.',
  },
  {
    step: '03',
    title: 'Connect & Hold Dates',
    text: 'Send a direct enquiry to your chosen venues and photographers; our desk coordinates availability and tours.',
  },
  {
    step: '04',
    title: 'Plan & Cherish',
    text: 'Lock your venue, pair regional guest favours, and step into your wedding week with calm confidence.',
  },
];

const VALUES = [
  ['Heritage First', 'Honouring sandstone architecture, regional craft, and gracious Rajasthani mehmaan-nawazi.'],
  ['Calm Transparency', 'Clear guest capacities, starting prices, and honest guidance with zero hidden clutter.'],
  ['Artisanal Detail', 'Championing local photographers, folk musicians, and handcrafted guest favours.'],
  ['Family Focus', 'Designing multi-day celebrations where elders, friends, and hosts stay effortlessly together.'],
];

export default function AboutUs() {
  const [page, setPage] = useState(null);
  const [counts, setCounts] = useState({ venues: 12, vendors: 12, cities: 20, couples: 450 });

  useEffect(() => {
    api
      .get('/pages/about-us')
      .then((r) => setPage(r.data))
      .catch(() => {});

    Promise.all([
      api.get('/venues', { params: { limit: 1 } }),
      api.get('/vendors', { params: { limit: 1 } }),
      api.get('/cities'),
    ])
      .then(([v, d, c]) => {
        setCounts({
          venues: v.data?.total || 12,
          vendors: d.data?.total || 12,
          cities: Array.isArray(c.data) ? c.data.length : 20,
          couples: 450,
        });
      })
      .catch(() => {});
  }, []);

  const heroSrc = page?.heroImage?.url || DEFAULT_HERO;
  const storyHtml = sanitizeRichContent(page?.content || DEFAULT_STORY);

  return (
    <div>
      <Helmet>
        <title>{page?.seoTitle || 'About Us · Palace Vows'}</title>
        <meta
          name="description"
          content={
            page?.seoDescription ||
            'Discover the story, mission, and Rajasthan-only curation behind Palace Vows — Plan • Cherish.'
          }
        />
      </Helmet>

      {/* Hero */}
      <section className="relative overflow-hidden bg-wine text-cream">
        <div className="absolute inset-0 opacity-30">
          <LazyImage src={heroSrc} alt="Palace Vows Rajasthan Heritage" className="h-full w-full object-cover" />
        </div>
        <div className="relative mx-auto max-w-5xl px-4 pb-20 pt-28 text-center">
          <p className="text-xs uppercase tracking-[0.35em] text-gold">HERITAGE • HOSPITALITY</p>
          <h1 className="mt-4 font-playfair text-4xl md:text-6xl">
            {page?.title || 'About Palace Vows'}
          </h1>
          <div className="gold-line mx-auto mt-5" />
          <p className="mx-auto mt-5 max-w-2xl text-cream/85">
            Curating Rajasthan&apos;s finest courtyards, forts, lake palaces, photographers, and artisanal wedding favours
            so your celebration feels considered, not crowded.
          </p>
        </div>
      </section>

      {/* Story & Mission */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-gold">Our Story & Mission</p>
            <div
              className="mt-4 space-y-4 leading-relaxed text-wine/85 [&_h2]:font-playfair [&_h2]:text-3xl [&_h2]:text-maroon [&_h3]:font-playfair [&_h3]:text-xl [&_h3]:text-maroon [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-maroon"
              dangerouslySetInnerHTML={{ __html: storyHtml }}
            />
          </div>
          <div className="arch-frame overflow-hidden border-2 border-gold/40 bg-white p-3 shadow-card">
            <LazyImage
              src={heroSrc}
              alt="Royal Rajasthani Wedding Courtyard"
              className="arch-frame h-80 w-full object-cover"
            />
            <div className="p-5 text-center">
              <p className="font-playfair text-xl text-maroon">Plan • Cherish</p>
              <p className="mt-1 text-xs uppercase tracking-[0.2em] text-gold">Jaipur · Udaipur · Jodhpur · Jaisalmer</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-wine py-14 text-cream">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ['Curated Venues', `${counts.venues}+`],
            ['Trusted Vendors', `${counts.vendors}+`],
            ['Rajasthan Cities', `${counts.cities}`],
            ['Happy Couples', `${counts.couples}+`],
          ].map(([label, val]) => (
            <div key={label} className="rounded-2xl border border-gold/25 bg-maroon/40 p-6 text-center">
              <p className="font-playfair text-4xl text-gold">{val}</p>
              <p className="mt-2 text-xs uppercase tracking-[0.2em] text-cream/80">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="text-center">
          <p className="text-xs uppercase tracking-[0.25em] text-gold">The Palace Vows Standard</p>
          <h2 className="mt-2 font-playfair text-3xl text-maroon">Why families choose us</h2>
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {WHY_US.map((card) => (
            <div key={card.title} className="card p-7">
              <card.icon className="text-gold" size={32} />
              <h3 className="mt-4 font-playfair text-2xl text-maroon">{card.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-wine/80">{card.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-blush py-16">
        <div className="mx-auto max-w-6xl px-4">
          <div className="text-center">
            <p className="text-xs uppercase tracking-[0.25em] text-gold">Simple Journey</p>
            <h2 className="mt-2 font-playfair text-3xl text-maroon">How it works</h2>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s) => (
              <div key={s.step} className="rounded-2xl bg-white p-6 shadow-card">
                <span className="font-playfair text-3xl text-gold">{s.step}</span>
                <h3 className="mt-3 font-playfair text-xl text-maroon">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-wine/75">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="flex items-center gap-2 text-gold">
          <Sparkles size={18} />
          <span className="text-xs uppercase tracking-[0.25em]">Our Values</span>
        </div>
        <h2 className="mt-2 font-playfair text-3xl text-maroon">Guided by craft and warmth</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {VALUES.map(([title, desc]) => (
            <div key={title} className="rounded-2xl border border-gold/30 bg-white p-6 shadow-card">
              <div className="flex items-center gap-2">
                <Compass size={18} className="text-gold" />
                <h3 className="font-playfair text-xl text-maroon">{title}</h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-wine/80">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-maroon py-16 text-center text-cream">
        <div className="mx-auto max-w-3xl px-4">
          <p className="text-xs uppercase tracking-[0.3em] text-gold">Begin Your Celebration</p>
          <h2 className="mt-3 font-playfair text-3xl md:text-4xl">Ready to shortlist your Rajasthan venue?</h2>
          <p className="mt-3 text-cream/80">
            Share your preferred cities, dates, and guest count with our Jaipur planning desk.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-4">
            <Link to="/contact" className="btn-outline border-gold text-cream hover:bg-gold hover:text-wine">
              Enquire Now
            </Link>
            <Link to="/venues" className="btn-primary bg-gold text-wine hover:bg-cream">
              Browse Venues
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
