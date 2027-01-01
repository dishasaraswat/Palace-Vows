import { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowRight,
  Building2,
  Calculator,
  CalendarCheck,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Crown,
  GitCompare,
  HeartHandshake,
  Loader2,
  MapPin,
  MessageCircle,
  Quote,
  Send,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import api from '../api/axios';
import VenueCard from '../components/VenueCard';
import VendorCard from '../components/VendorCard';
import LazyImage from '../components/LazyImage';
import Reveal from '../components/Reveal';
import HeroSlider, { optimizeCloudinaryUrl } from '../components/HeroSlider';
import { HomeSkeleton } from '../components/SkeletonCard';
import { useSettings } from '../context/SettingsContext';
import { useCustomer } from '../context/CustomerContext';
import { buildWhatsAppHref, validateContactFields } from '../utils/formValidation';

const DEFAULT_HERO_IMG =
  'https://res.cloudinary.com/oqs0e4zm/image/upload/w_1920,q_auto,f_auto/v1797315517/colors-events/hotqyg0vbbuaycbxhk2e.webp';

const DEFAULT_BUDGET_TIERS = [
  {
    name: 'Boutique',
    guests: '80 – 150 Guests',
    nights: '2 Nights / 3 Days',
    range: '₹18L – ₹32L',
    description: 'Intimate heritage havelis and garden resorts with warm family hospitality.',
  },
  {
    name: 'Premium Heritage',
    guests: '150 – 300 Guests',
    nights: '2 – 3 Nights',
    range: '₹35L – ₹65L',
    description: 'Sandstone courtyards, pool lawns, and full-buyout heritage hotels across Rajasthan.',
  },
  {
    name: 'Royal Palace',
    guests: '250 – 600+ Guests',
    nights: '3 Nights / 4 Days',
    range: '₹75L – ₹1.8Cr+',
    description: 'Iconic lakeside palaces and grand forts built for multi-ceremony royal celebrations.',
  },
];

const CITY_VISUALS = [
  {
    name: 'Jaipur',
    tagline: 'Pink City Courtyards & Amber Forts',
    image:
      'https://res.cloudinary.com/oqs0e4zm/image/upload/w_1200,q_auto,f_auto/v1797315538/colors-events/mrjgib84umadolk9htnj.webp',
  },
  {
    name: 'Udaipur',
    tagline: 'Lakeside Palaces & Aravalli Sunsets',
    image:
      'https://res.cloudinary.com/oqs0e4zm/image/upload/w_1200,q_auto,f_auto/v1797315667/colors-events/zgzbsclqaf0wmc78d2ys.webp',
  },
  {
    name: 'Jodhpur',
    tagline: 'Blue City Ramparts & Sandstone Stays',
    image:
      'https://res.cloudinary.com/oqs0e4zm/image/upload/w_1200,q_auto,f_auto/v1797315380/colors-events/m8amxpxwodbos5fsf1su.webp',
  },
  {
    name: 'Jaisalmer',
    tagline: 'Golden Desert Forts & Starlit Lawns',
    image:
      'https://res.cloudinary.com/oqs0e4zm/image/upload/w_1200,q_auto,f_auto/v1797315517/colors-events/hotqyg0vbbuaycbxhk2e.webp',
  },
  {
    name: 'Pushkar',
    tagline: 'Sacred Gardens & Tranquil Retreats',
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80',
  },
  {
    name: 'Kumbhalgarh',
    tagline: 'Hilltop Heritage & Forest Resorts',
    image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200&q=80',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: Compass,
    title: 'Explore & Shortlist',
    text: 'Filter Rajasthan palaces, heritage forts, and hotels by city, guest capacity, and budget.',
  },
  {
    step: '02',
    icon: CalendarCheck,
    title: 'Compare & Tour',
    text: 'Stack room inventories, per-plate rates, and lawns side by side, then request date holds.',
  },
  {
    step: '03',
    icon: Sparkles,
    title: 'Lock Dates & Celebrate',
    text: 'Receive a custom quote within 24 hours, book verified vendors, and celebrate stress-free.',
  },
];

const WHY_US = [
  {
    icon: Crown,
    title: 'Rajasthan-Only Curation',
    text: 'Dedicated exclusively to Rajasthan — from Jaipur havelis to Udaipur lakeside palaces.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified Venues & Rates',
    text: 'Transparent guest capacities, room counts, and indicative starting prices upfront.',
  },
  {
    icon: HeartHandshake,
    title: 'Dedicated Jaipur Desk',
    text: 'Every quote and enquiry is handled by real planners in Jaipur — never automated bots.',
  },
  {
    icon: GitCompare,
    title: 'Calm Side-by-Side Compare',
    text: 'Shortlist and compare multiple properties on one screen with your whole family.',
  },
];

const TESTIMONIALS = [
  {
    quote:
      'The courtyard at dusk felt like a living painting. Palace Vows held our Udaipur dates without fuss and guided our family through every room block.',
    author: 'Meera & Kabir',
    location: 'Udaipur Lakeside Celebration',
  },
  {
    quote:
      'Comparing two heritage forts on one screen saved us weeks of calls. The quote we received matched our final hotel proposal down to the plate.',
    author: 'Ananya & Siddharth',
    location: 'Jodhpur Fort Wedding',
  },
  {
    quote:
      'From our Jaipur sangeet lawn to handcrafted block-printed favours, the Palace Vows team made planning across three cities feel effortless.',
    author: 'Rhea & Devansh',
    location: 'Jaipur Palace Wedding',
  },
];

const FAQS = [
  {
    q: 'Is Palace Vows really free for couples?',
    a: 'Yes. Shortlisting venues, comparing properties, and requesting custom quotes through our Jaipur desk are 100% free for couples and families.',
  },
  {
    q: 'How quickly do I receive a quote or venue availability?',
    a: 'Our Jaipur planning desk responds within 24 hours with verified date availability, room-block rates, and per-plate estimates.',
  },
  {
    q: 'How far in advance should we book a Rajasthan palace or fort?',
    a: 'For peak winter dates (November to February), we recommend locking your primary venue 6 to 10 months ahead, especially for full-buyout heritage palaces.',
  },
  {
    q: 'Can you also help with photographers and wedding favours?',
    a: 'Yes! Browse our vetted Rajasthan wedding photographers and artisanal favour studios, or mention them in your quote request for bundled recommendations.',
  },
  {
    q: 'Do listed prices include accommodation and catering?',
    a: 'Each venue card clearly displays the starting package/buyout estimate and per-plate catering indicator. Exact inclusions are detailed in your custom quote.',
  },
];

export default function Home() {
  const navigate = useNavigate();
  const { hash } = useLocation();
  const s = useSettings() || {};
  const { profile, saveProfile, openJourney } = useCustomer();
  const carouselRef = useRef(null);

  const [cities, setCities] = useState([]);
  const [venues, setVenues] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [heroSlides, setHeroSlides] = useState([]);
  const [stats, setStats] = useState({ venues: 12, cities: 20, vendors: 12, couples: 450 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState({ city: '', guests: '', budget: '' });
  const [slide, setSlide] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);

  const [consult, setConsult] = useState({
    month: '',
    guests: '',
    budget: '',
    name: profile?.name || '',
    phone: profile?.phone || '',
    email: profile?.email || '',
  });
  const [consultErrors, setConsultErrors] = useState({});
  const [consultBusy, setConsultBusy] = useState(false);
  const [consultDone, setConsultDone] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setConsult((prev) => ({
      ...prev,
      name: prev.name || profile.name || '',
      phone: prev.phone || profile.phone || '',
      email: prev.email || profile.email || '',
    }));
  }, [profile]);

  useEffect(() => {
    Promise.all([
      api.get('/cities'),
      api.get('/venues', { params: { featured: true, limit: 9 } }),
      api.get('/vendors', { params: { featured: true, limit: 6 } }),
      api.get('/settings/stats').catch(() => ({ data: null })),
      api.get('/settings/hero-slides').catch(() => ({ data: null })),
    ])
      .then(([c, v, d, st, hs]) => {
        const cityList = Array.isArray(c.data) ? c.data : [];
        const venueList = v.data?.items || [];
        const vendorList = d.data?.items || [];
        setCities(cityList);
        setVenues(venueList);
        setVendors(vendorList);
        if (Array.isArray(hs?.data?.slides)) {
          setHeroSlides(hs.data.slides);
        } else {
          setHeroSlides(
            venueList
              .filter((item) => item.images?.[0]?.url)
              .slice(0, 5)
              .map((item) => ({
                imageUrl: item.images[0].url,
                title: item.name,
                city: item.city,
                slug: item.slug,
              }))
          );
        }
        if (st?.data) {
          setStats(st.data);
        } else {
          setStats({
            venues: v.data?.total || venueList.length || 12,
            cities: cityList.length || 20,
            vendors: d.data?.total || vendorList.length || 12,
            couples: 450,
          });
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!loading && hash === '#reviews') {
      const el = document.getElementById('reviews');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }, [loading, hash]);

  const firstSlideUrl = heroSlides[0]?.imageUrl
    ? optimizeCloudinaryUrl(heroSlides[0].imageUrl)
    : DEFAULT_HERO_IMG;
  const budgetTiers =
    Array.isArray(s.budgetTiers) && s.budgetTiers.length > 0 ? s.budgetTiers : DEFAULT_BUDGET_TIERS;

  const waHref = buildWhatsAppHref(
    s.whatsapp || 'https://wa.me/919876543210',
    'Hello Palace Vows, I am looking for a royal wedding venue in Rajasthan.'
  );

  const onSearch = (e) => {
    e.preventDefault();
    const q = new URLSearchParams();
    if (search.city) q.set('city', search.city);
    if (search.guests) q.set('minCapacity', search.guests);
    if (search.budget) q.set('maxPrice', search.budget);
    navigate(`/venues?${q.toString()}`);
  };

  const scrollCarousel = (dir) => {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({ left: dir * 360, behavior: 'smooth' });
  };

  const updateConsultField = (key, value) => {
    setConsult((prev) => ({ ...prev, [key]: value }));
    if (consultErrors[key]) setConsultErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const submitConsultation = async (e) => {
    e.preventDefault();
    const fieldErrors = validateContactFields(consult);
    if (Object.keys(fieldErrors).length > 0) {
      setConsultErrors(fieldErrors);
      return;
    }
    const name = consult.name.trim();
    const phone = consult.phone.trim();
    const email = consult.email.trim();
    setConsultBusy(true);
    try {
      await api.post('/enquiries', {
        kind: 'consultation',
        targetName: 'Home Consultation Form',
        name,
        phone,
        email,
        month: consult.month.trim(),
        guests: consult.guests ? Number(consult.guests) : undefined,
        budget: consult.budget.trim(),
        message: 'Consultation requested from Home page CTA',
      });
      saveProfile({ name, phone, email });
      toast.success('Consultation requested! Our Jaipur planner will call you soon.');
      setConsultDone(true);
      setConsult((prev) => ({ ...prev, month: '', guests: '', budget: '' }));
    } catch (err) {
      if (err.response?.data?.errors) setConsultErrors(err.response.data.errors);
      toast.error(err.response?.data?.message || 'Could not submit request');
    } finally {
      setConsultBusy(false);
    }
  };

  if (loading) return <HomeSkeleton />;

  const cityCardList = CITY_VISUALS.map((cv) => {
    const venueMatch = venues.find((v) => v.city?.toLowerCase() === cv.name.toLowerCase() && v.images?.[0]?.url);
    return { ...cv, image: venueMatch?.images?.[0]?.url || cv.image };
  });

  const extraCities = cities.filter(
    (c) => !CITY_VISUALS.some((cv) => cv.name.toLowerCase() === c.name.toLowerCase())
  );

  return (
    <div>
      <Helmet>
        <title>Palace Vows · Find Your Royal Wedding Venue in Rajasthan</title>
        <meta
          name="description"
          content="Discover verified royal wedding venues, forts, heritage hotels, and wedding vendors across Rajasthan with Palace Vows."
        />
        {heroSlides.length > 0 && <link rel="preload" as="image" href={firstSlideUrl} />}
      </Helmet>

      {/* 1. FULL-SCREEN HERO SLIDER */}
      <HeroSlider slides={heroSlides}>
        <p className="text-xs font-medium uppercase tracking-[0.35em] text-gold">RAJASTHAN ROYAL WEDDINGS</p>
        <h1 className="mt-4 font-playfair text-3xl font-bold leading-tight text-cream sm:text-5xl md:text-6xl">
          Find Your Royal Wedding Venue in Rajasthan
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm text-cream/90 sm:mt-5 sm:text-base md:text-lg">
          Curated heritage forts, lakeside palaces, and grand courtyard hotels across Jaipur, Udaipur, Jodhpur &amp;
          Jaisalmer.
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-3 sm:mt-8 sm:gap-4">
          <button
            type="button"
            onClick={() => openJourney()}
            className="btn-gold px-6 py-3 shadow-xl sm:px-7 sm:py-3.5"
          >
            <Sparkles size={16} /> Start my Wedding Journey
          </button>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-gold/80 bg-wine/60 px-6 py-3 text-sm font-semibold text-cream backdrop-blur-sm transition hover:-translate-y-0.5 hover:border-[#25D366] hover:bg-[#25D366] sm:px-7 sm:py-3.5"
          >
            <MessageCircle size={16} /> WhatsApp us
          </a>
        </div>
      </HeroSlider>

      {/* FLOATING SEARCH BAR OVERLAPPING HERO EDGE */}
      <div className="relative z-20 mx-auto -mt-12 max-w-5xl px-4">
        <form
          onSubmit={onSearch}
          className="grid gap-3 rounded-3xl border border-gold/30 bg-cream p-4 text-wine shadow-xl md:grid-cols-4 md:p-5"
        >
          <select
            aria-label="Select City"
            value={search.city}
            onChange={(e) => setSearch({ ...search, city: e.target.value })}
          >
            <option value="">All Rajasthan Cities</option>
            {cities.map((c) => (
              <option key={c._id} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            aria-label="Number of Guests"
            type="number"
            min="1"
            placeholder="Guests (e.g. 200)"
            value={search.guests}
            onChange={(e) => setSearch({ ...search, guests: e.target.value })}
          />
          <select
            aria-label="Budget"
            value={search.budget}
            onChange={(e) => setSearch({ ...search, budget: e.target.value })}
          >
            <option value="">Any Budget</option>
            <option value="500000">Up to ₹5 Lakhs</option>
            <option value="1500000">Up to ₹15 Lakhs</option>
            <option value="3000000">Up to ₹30 Lakhs</option>
            <option value="6000000">Up to ₹60 Lakhs</option>
          </select>
          <button type="submit" className="btn-gold w-full py-3 font-semibold">
            Find my venue
          </button>
        </form>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center text-xs font-medium tracking-wide text-wine/75">
          <span>Free for couples · Reply in 24 hours · Verified venues</span>
          <Link
            to="/find-my-palace"
            className="inline-flex items-center gap-1 font-semibold text-maroon underline decoration-gold/80 underline-offset-2 transition hover:text-wine"
          >
            <Compass size={13} className="text-gold" /> Not sure? Try Find My Palace →
          </Link>
        </div>
      </div>

      {/* 2. STATS STRIP */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid grid-cols-2 gap-4 rounded-3xl bg-wine p-6 text-cream shadow-card md:grid-cols-4 md:p-8">
          {[
            { icon: Building2, label: 'Curated Venues', value: `${stats.venues}+` },
            { icon: MapPin, label: 'Rajasthan Cities', value: `${stats.cities}` },
            { icon: Camera, label: 'Vetted Vendors', value: `${stats.vendors}+` },
            { icon: Users, label: 'Happy Couples', value: `${stats.couples}+` },
          ].map((item) => (
            <div key={item.label} className="flex flex-col items-center rounded-2xl bg-maroon/40 p-4 text-center">
              <item.icon size={22} className="text-gold" />
              <p className="mt-2 font-playfair text-3xl font-bold text-gold md:text-4xl">{item.value}</p>
              <p className="mt-1 text-xs uppercase tracking-widest text-cream/85">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. BUDGET GUIDE */}
      <Reveal>
        <section className="bg-blush/70 py-16">
          <div className="mx-auto max-w-7xl px-4">
            <div className="text-center">
              <p className="text-xs font-medium uppercase tracking-[0.3em] text-gold">BUDGET GUIDE</p>
              <h2 className="mt-2 font-playfair text-3xl text-maroon md:text-4xl">What a Rajasthan wedding costs</h2>
              <p className="mx-auto mt-2 max-w-2xl text-sm text-wine/75">
                Indicative venue + catering buyout ranges across our Rajasthan properties. Request a tailored breakdown
                for your exact guest list.
              </p>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {budgetTiers.map((tier, idx) => (
                <div
                  key={tier.name || idx}
                  className="flex flex-col justify-between rounded-3xl border border-gold/25 bg-white p-7 text-wine shadow-card transition duration-300 hover:-translate-y-1.5 hover:border-gold hover:shadow-xl"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-blush px-3 py-1 text-xs font-semibold uppercase tracking-wider text-maroon">
                        {tier.name}
                      </span>
                      <Crown size={18} className="text-gold" />
                    </div>
                    <p className="mt-5 font-playfair text-3xl font-bold text-maroon">
                      {tier.range}
                    </p>
                    <div className="mt-4 space-y-1.5 text-sm text-wine/80">
                      <p>
                        <strong>Guests:</strong> {tier.guests}
                      </p>
                      <p>
                        <strong>Stay:</strong> {tier.nights}
                      </p>
                    </div>
                    {tier.description && (
                      <p className="mt-3 text-xs leading-relaxed text-wine/70">
                        {tier.description}
                      </p>
                    )}
                  </div>

                  <Link
                    to={`/get-quote?tier=${encodeURIComponent(tier.name)}&budget=${encodeURIComponent(
                      `${tier.name} (${tier.range})`
                    )}`}
                    className="btn-gold mt-6 w-full py-2.5 text-xs font-semibold"
                  >
                    Get exact quote <ArrowRight size={14} />
                  </Link>
                </div>
              ))}
            </div>

            <div className="mt-10 flex flex-col items-center justify-between gap-5 rounded-3xl border border-gold/40 bg-white p-6 shadow-card sm:flex-row sm:p-8">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blush text-maroon">
                  <Calculator size={24} className="text-gold" />
                </span>
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.25em] text-gold">INTERACTIVE PLANNER</p>
                  <h3 className="mt-1 font-playfair text-2xl text-maroon">Wedding Budget Calculator</h3>
                  <p className="mt-1 text-sm text-wine/75">
                    Dial in your wedding tier, guest count, number of functions, and Hotel vs Royal Heritage to see an
                    itemised cost breakdown in seconds.
                  </p>
                </div>
              </div>
              <Link
                to="/plan/budget-calculator"
                className="btn-gold shrink-0 px-6 py-3 font-semibold"
              >
                Open Budget Calculator <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      </Reveal>

      {/* 4a. HOW IT WORKS */}
      <Reveal>
        <section className="mx-auto max-w-7xl px-4 py-16">
          <div className="text-center">
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-gold">SIMPLE PLANNING</p>
            <h2 className="mt-2 font-playfair text-3xl text-maroon md:text-4xl">How it works</h2>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => (
              <div
                key={item.step}
                className="card border border-gold/20 p-7 transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blush text-maroon">
                    <item.icon size={24} className="text-maroon" />
                  </span>
                  <span className="font-playfair text-3xl font-bold text-gold/70">{item.step}</span>
                </div>
                <h3 className="mt-5 font-playfair text-2xl text-maroon">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-wine/75">{item.text}</p>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      {/* 4c. FEATURED VENUES CAROUSEL */}
      <Reveal>
        <section className="bg-white py-16">
          <div className="mx-auto max-w-7xl px-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.3em] text-gold">CURATED COLLECTION</p>
                <h2 className="mt-2 font-playfair text-3xl text-maroon md:text-4xl">Featured Royal Venues</h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => scrollCarousel(-1)}
                  aria-label="Previous venues"
                  className="rounded-full border border-gold/60 p-2.5 text-maroon transition hover:bg-blush"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollCarousel(1)}
                  aria-label="Next venues"
                  className="rounded-full border border-gold/60 p-2.5 text-maroon transition hover:bg-blush"
                >
                  <ChevronRight size={18} />
                </button>
                <Link to="/venues" className="btn-outline ml-2 text-xs">
                  View all
                </Link>
              </div>
            </div>

            <div
              ref={carouselRef}
              className="mt-8 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4 scroll-smooth"
            >
              {venues.map((v) => (
                <div key={v._id} className="w-[290px] shrink-0 snap-start sm:w-[350px]">
                  <VenueCard venue={v} />
                </div>
              ))}
            </div>
          </div>
        </section>
      </Reveal>

      {/* 4d. WHERE WILL YOU SAY I DO — CITY IMAGE CARDS & CHIPS */}
      <Reveal>
        <section className="bg-blush py-16">
          <div className="mx-auto max-w-7xl px-4">
            <div className="text-center">
              <p className="text-xs font-medium uppercase tracking-[0.3em] text-gold">DESTINATION CITIES</p>
              <h2 className="mt-2 font-playfair text-3xl text-maroon md:text-4xl">Where will you say I do</h2>
            </div>

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {cityCardList.map((city) => (
                <Link
                  key={city.name}
                  to={`/venues?city=${encodeURIComponent(city.name)}`}
                  className="group relative h-56 overflow-hidden rounded-3xl shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <LazyImage
                    src={city.image}
                    alt={`${city.name} wedding venues`}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-wine/90 via-wine/35 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-cream">
                    <p className="font-playfair text-2xl font-semibold text-gold">{city.name}</p>
                    <p className="mt-0.5 text-xs text-cream/85">{city.tagline}</p>
                  </div>
                </Link>
              ))}
            </div>

            {extraCities.length > 0 && (
              <div className="mt-8 flex flex-wrap justify-center gap-2.5">
                {extraCities.map((c) => (
                  <Link
                    key={c._id}
                    to={`/venues?city=${encodeURIComponent(c.name)}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-white px-4 py-2 text-xs font-medium text-wine shadow-sm transition hover:bg-maroon hover:text-cream"
                  >
                    <MapPin size={13} className="text-gold" /> {c.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>
      </Reveal>

      {/* 4b. WHY CHOOSE US (4 CARDS) */}
      <Reveal>
        <section className="mx-auto max-w-7xl px-4 py-16">
          <div className="text-center">
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-gold">THE PALACE VOWS PROMISE</p>
            <h2 className="mt-2 font-playfair text-3xl text-maroon md:text-4xl">Why couples choose us</h2>
          </div>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_US.map((card) => (
              <div
                key={card.title}
                className="card border border-blush p-6 transition duration-300 hover:-translate-y-1 hover:shadow-xl"
              >
                <card.icon className="text-gold" size={30} />
                <h3 className="mt-4 font-playfair text-xl text-maroon">{card.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-wine/75">{card.text}</p>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      {/* 4e. FEATURED VENDORS */}
      <Reveal>
        <section className="bg-white py-16">
          <div className="mx-auto max-w-7xl px-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.3em] text-gold">ARTISANS &amp; STORYTELLERS</p>
                <h2 className="mt-2 font-playfair text-3xl text-maroon md:text-4xl">Featured Wedding Vendors</h2>
              </div>
              <div className="flex gap-2">
                <Link to="/vendors/photographer" className="btn-outline text-xs">
                  Photographers
                </Link>
                <Link to="/vendors/wedding-favor" className="btn-outline text-xs">
                  Wedding Favors
                </Link>
              </div>
            </div>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {vendors.map((v) => (
                <VendorCard key={v._id} vendor={v} />
              ))}
            </div>
          </div>
        </section>
      </Reveal>

      {/* 4f. TESTIMONIALS SLIDER */}
      <Reveal>
        <section id="reviews" className="scroll-mt-24 bg-blush py-16">
          <div className="mx-auto max-w-4xl px-4 text-center">
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-gold">COUPLE STORIES</p>
            <h2 className="mt-2 font-playfair text-3xl text-maroon md:text-4xl">Words from families</h2>

            <div className="relative mt-8 rounded-3xl bg-white p-8 shadow-card sm:p-10">
              <Quote className="mx-auto text-gold" size={32} />
              <p className="mt-4 font-playfair text-lg italic leading-relaxed text-wine md:text-xl">
                &ldquo;{TESTIMONIALS[slide].quote}&rdquo;
              </p>
              <p className="mt-5 font-semibold text-maroon">{TESTIMONIALS[slide].author}</p>
              <p className="text-xs uppercase tracking-widest text-gold">{TESTIMONIALS[slide].location}</p>

              <div className="mt-6 flex items-center justify-center gap-4">
                <button
                  type="button"
                  aria-label="Previous testimonial"
                  onClick={() => setSlide((prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)}
                  className="rounded-full border border-gold/50 p-2 text-maroon hover:bg-blush"
                >
                  <ChevronLeft size={16} />
                </button>
                <div className="flex gap-2">
                  {TESTIMONIALS.map((t, i) => (
                    <button
                      key={t.author}
                      type="button"
                      aria-label={`Testimonial ${i + 1}`}
                      onClick={() => setSlide(i)}
                      className={`h-2.5 rounded-full transition-all ${
                        slide === i ? 'w-6 bg-maroon' : 'w-2.5 bg-gold/40'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  aria-label="Next testimonial"
                  onClick={() => setSlide((prev) => (prev + 1) % TESTIMONIALS.length)}
                  className="rounded-full border border-gold/50 p-2 text-maroon hover:bg-blush"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>
        </section>
      </Reveal>

      {/* 4g. FAQ ACCORDION */}
      <Reveal>
        <section className="mx-auto max-w-4xl px-4 py-16">
          <div className="text-center">
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-gold">QUESTIONS ANSWERED</p>
            <h2 className="mt-2 font-playfair text-3xl text-maroon md:text-4xl">Frequently asked questions</h2>
          </div>

          <div className="mt-8 space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="overflow-hidden rounded-2xl border border-blush bg-white shadow-card">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left font-medium text-maroon"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={18}
                      className={`shrink-0 text-gold transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-blush px-6 py-4 text-sm leading-relaxed text-wine/80">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </Reveal>

      {/* 4i. FINAL CTA BAND WITH CONSULTATION FORM */}
      <Reveal>
        <section className="bg-wine py-16 text-cream">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 lg:grid-cols-[1fr_1.15fr]">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.35em] text-gold">FREE CONSULTATION</p>
              <h2 className="mt-3 font-playfair text-3xl md:text-4xl">Tell us your dates &amp; guest count</h2>
              <p className="mt-3 text-sm leading-relaxed text-cream/85 md:text-base">
                Get a curated shortlist of available Rajasthan palaces, room blocks, and transparent quotes from our
                Jaipur planning desk in 24 hours.
              </p>
              <ul className="mt-5 space-y-2 text-sm text-cream/90">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-gold" /> Zero consultation fee for couples
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-gold" /> Direct hotel &amp; heritage fort pricing
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-gold" /> Customised for Jaipur, Udaipur, Jodhpur &amp; more
                </li>
              </ul>
            </div>

            <div className="rounded-3xl bg-cream p-6 text-wine shadow-xl sm:p-8">
              {consultDone ? (
                <div className="py-6 text-center">
                  <Sparkles className="mx-auto text-gold" size={32} />
                  <h3 className="mt-3 font-playfair text-2xl text-maroon">Consultation Scheduled!</h3>
                  <p className="mt-2 text-sm text-wine/80">
                    Thank you! Our Jaipur wedding desk has saved your details and will reach out within 24 hours.
                  </p>
                  <button
                    type="button"
                    onClick={() => setConsultDone(false)}
                    className="btn-outline mt-5 text-xs"
                  >
                    Submit another request
                  </button>
                </div>
              ) : (
                <form noValidate onSubmit={submitConsultation} className="grid gap-3 sm:grid-cols-2">
                  <h3 className="font-playfair text-2xl text-maroon sm:col-span-2">Request a Free Consultation</h3>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-wine/75">Wedding Month</label>
                    <input
                      placeholder="e.g. Dec 2026"
                      value={consult.month}
                      onChange={(e) => updateConsultField('month', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-wine/75">Estimated Guests</label>
                    <input
                      type="number"
                      min="1"
                      placeholder="e.g. 250"
                      value={consult.guests}
                      onChange={(e) => updateConsultField('guests', e.target.value)}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-wine/75">Estimated Budget</label>
                    <select
                      value={consult.budget}
                      onChange={(e) => updateConsultField('budget', e.target.value)}
                    >
                      <option value="">Estimated wedding budget</option>
                      {budgetTiers.map((t) => (
                        <option key={t.name} value={`${t.name} (${t.range})`}>
                          {t.name} ({t.range})
                        </option>
                      ))}
                      <option value="Custom / Flexible">Custom / Flexible</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-wine/75">
                      Full Name <span className="text-red-600" aria-hidden="true">*</span>
                    </label>
                    <input
                      required
                      placeholder="Your full name"
                      value={consult.name}
                      onChange={(e) => updateConsultField('name', e.target.value)}
                      className={consultErrors.name ? 'border-red-500' : ''}
                    />
                    {consultErrors.name && <p className="mt-1 text-xs text-red-600">{consultErrors.name}</p>}
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-wine/75">
                      Phone / WhatsApp <span className="text-red-600" aria-hidden="true">*</span>
                    </label>
                    <input
                      required
                      type="tel"
                      placeholder="10-digit phone"
                      value={consult.phone}
                      onChange={(e) => updateConsultField('phone', e.target.value)}
                      className={consultErrors.phone ? 'border-red-500' : ''}
                    />
                    {consultErrors.phone && <p className="mt-1 text-xs text-red-600">{consultErrors.phone}</p>}
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-medium text-wine/75">
                      Email <span className="text-red-600" aria-hidden="true">*</span>
                    </label>
                    <input
                      required
                      type="email"
                      placeholder="you@example.com"
                      value={consult.email}
                      onChange={(e) => updateConsultField('email', e.target.value)}
                      className={consultErrors.email ? 'border-red-500' : ''}
                    />
                    {consultErrors.email && <p className="mt-1 text-xs text-red-600">{consultErrors.email}</p>}
                  </div>
                  <button type="submit" disabled={consultBusy} className="btn-gold w-full py-3 sm:col-span-2">
                    {consultBusy ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
                    {consultBusy ? 'Sending…' : 'Book Free Consultation'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
