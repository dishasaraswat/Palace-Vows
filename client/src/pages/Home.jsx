import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useNavigate } from 'react-router-dom';
import { Castle, Hotel, MapPin, Quote } from 'lucide-react';
import api from '../api/axios';
import VenueCard from '../components/VenueCard';
import VendorCard from '../components/VendorCard';
import Spinner from '../components/Spinner';
import LazyImage from '../components/LazyImage';

export default function Home() {
  const navigate = useNavigate();
  const [cities, setCities] = useState([]);
  const [venues, setVenues] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState({ city: '', type: '', guests: '', budget: '' });

  useEffect(() => {
    Promise.all([
      api.get('/cities'),
      api.get('/venues', { params: { featured: true, limit: 6 } }),
      api.get('/vendors', { params: { featured: true, limit: 6 } }),
    ])
      .then(([c, v, d]) => {
        setCities(c.data);
        setVenues(v.data.items || []);
        setVendors(d.data.items || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const onSearch = (e) => {
    e.preventDefault();
    const q = new URLSearchParams();
    if (search.city) q.set('city', search.city);
    if (search.type) q.set('type', search.type);
    if (search.guests) q.set('minCapacity', search.guests);
    if (search.budget) q.set('maxPrice', search.budget);
    navigate(`/venues?${q.toString()}`);
  };

  if (loading) return <Spinner />;

  return (
    <div>
      <Helmet>
        <title>Colors Events · Plan • Cherish</title>
      </Helmet>
      <section className="relative overflow-hidden bg-wine text-cream">
        <div className="absolute inset-0 opacity-30">
          <LazyImage
            src="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1800&q=80"
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
        <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-28 text-center">
          <p className="text-xs tracking-[0.35em] text-gold">RAJASTHAN WEDDINGS</p>
          <h1 className="mt-4 font-playfair text-4xl md:text-6xl">Plan • Cherish</h1>
          <p className="mx-auto mt-4 max-w-2xl text-cream/80">
            Courtyards, forts, and lake hotels — a private shortlist of venues and vendors across Rajasthan.
          </p>
          <form
            onSubmit={onSearch}
            className="mx-auto mt-10 grid max-w-4xl gap-3 rounded-3xl bg-cream p-4 text-left text-wine shadow-card md:grid-cols-5"
          >
            <select value={search.city} onChange={(e) => setSearch({ ...search, city: e.target.value })}>
              <option value="">City</option>
              {cities.map((c) => (
                <option key={c._id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            <select value={search.type} onChange={(e) => setSearch({ ...search, type: e.target.value })}>
              <option value="">Venue type</option>
              <option value="hotel">Hotel</option>
              <option value="fort-heritage-resort">Fort / Heritage / Resort</option>
            </select>
            <input
              type="number"
              placeholder="Guests"
              value={search.guests}
              onChange={(e) => setSearch({ ...search, guests: e.target.value })}
            />
            <input
              type="number"
              placeholder="Max budget"
              value={search.budget}
              onChange={(e) => setSearch({ ...search, budget: e.target.value })}
            />
            <button className="btn-primary">Search</button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16">
        <h2 className="font-playfair text-3xl text-maroon">Featured venues</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {venues.map((v) => (
            <VenueCard key={v._id} venue={v} />
          ))}
        </div>
      </section>

      <section className="bg-blush py-16">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="font-playfair text-3xl text-maroon">Browse by city</h2>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
            {cities.map((c) => (
              <Link
                key={c._id}
                to={`/venues?city=${encodeURIComponent(c.name)}`}
                className="rounded-2xl bg-white px-4 py-5 text-center shadow-card hover:text-maroon"
              >
                <MapPin className="mx-auto mb-2 text-gold" size={18} />
                {c.name}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16">
        <h2 className="font-playfair text-3xl text-maroon">Categories</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <Link to="/venues/hotel" className="card flex items-center gap-6 p-8 hover:shadow-lg">
            <Hotel className="text-gold" size={40} />
            <div>
              <h3 className="font-playfair text-2xl">Hotel</h3>
              <p className="text-sm text-wine/70">Ballrooms, lawns, and rooms for the whole baraat.</p>
            </div>
          </Link>
          <Link to="/venues/fort-heritage-resort" className="card flex items-center gap-6 p-8 hover:shadow-lg">
            <Castle className="text-gold" size={40} />
            <div>
              <h3 className="font-playfair text-2xl">Fort / Heritage / Resort</h3>
              <p className="text-sm text-wine/70">Ramparts, havelis, and hill stays with history in the walls.</p>
            </div>
          </Link>
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="font-playfair text-3xl text-maroon">Featured vendors</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {vendors.map((v) => (
              <VendorCard key={v._id} vendor={v} />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16">
        <h2 className="font-playfair text-3xl text-maroon">Why choose us</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[
            ['Only Rajasthan', 'We list hotels and heritage stays from Jaipur to Jaisalmer — nowhere else.'],
            ['Human shortlists', 'Every enquiry is read by our Jaipur desk, not a chatbot maze.'],
            ['Compare with calm', 'Save three venues, stack rooms and plates, then decide over chai.'],
          ].map(([t, d]) => (
            <div key={t} className="card p-6">
              <h3 className="font-playfair text-xl text-maroon">{t}</h3>
              <p className="mt-2 text-sm text-wine/70">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-blush py-16">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="font-playfair text-3xl text-maroon">Words from families</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {[
              ['The courtyard at dusk felt like a painting. Colors Events held our dates without fuss.', 'Meera & Kabir, Udaipur'],
              ['We compared two forts on one screen and slept easier. The photographer they suggested was gold.', 'Ananya, Jodhpur'],
            ].map(([q, n]) => (
              <blockquote key={n} className="card p-6">
                <Quote className="text-gold" />
                <p className="mt-3 italic">{q}</p>
                <footer className="mt-3 text-sm text-wine/60">{n}</footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-maroon py-16 text-center text-cream">
        <h2 className="font-playfair text-3xl">Tell us your dates</h2>
        <p className="mt-2 text-cream/80">A planner in Jaipur will write back within a day.</p>
        <Link to="/contact" className="btn-outline mt-6 border-gold text-cream">
          Contact us
        </Link>
      </section>
    </div>
  );
}
