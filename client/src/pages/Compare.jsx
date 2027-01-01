import { useCallback, useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Building2,
  Check,
  GitCompare,
  Heart,
  MapPin,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import api, { mediaUrl, onImgError } from '../api/axios';
import EmptyState from '../components/EmptyState';
import LazyImage from '../components/LazyImage';
import Spinner from '../components/Spinner';
import { MAX_COMPARE, useCompare } from '../context/CompareContext';
import { useWishlist } from '../context/WishlistContext';

const FILTER_AMENITIES = [
  'Banquet lawn',
  'Indoor hall',
  'Poolside venue',
  'In-house catering',
  'Parking',
  'Guest rooms',
  'Valet',
  'Mandap setup',
];

const DEFAULT_COMPARE_FILTERS = {
  q: '',
  city: '',
  type: '',
  minCapacity: '',
  amenities: [],
  sort: 'popular',
};

function allValuesSame(values) {
  if (values.length <= 1) return true;
  const first = JSON.stringify(values[0]);
  return values.every((v) => JSON.stringify(v) === first);
}

export default function Compare() {
  const { ids, has: isCompared, add: addToCompare, remove: removeFromCompare, pruneMissing, clear } = useCompare();
  const { venueIds: wishlistIds, hasVenue: isWishlisted, toggleVenue, pruneMissing: pruneWishlist } = useWishlist();

  const [tab, setTab] = useState('compare');
  const [venues, setVenues] = useState([]);
  const [loadingCompare, setLoadingCompare] = useState(true);
  const [compareError, setCompareError] = useState('');
  const [onlyDiff, setOnlyDiff] = useState(false);

  const [shortlistVenues, setShortlistVenues] = useState([]);
  const [loadingShortlist, setLoadingShortlist] = useState(false);

  const [cities, setCities] = useState([]);
  const [filters, setFilters] = useState(DEFAULT_COMPARE_FILTERS);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [catalog, setCatalog] = useState({ items: [], page: 1, pages: 1, total: 0 });
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    api
      .get('/cities')
      .then((r) => setCities(Array.isArray(r.data) ? r.data : []))
      .catch(() => {});
  }, []);

  // Load compared venues from API, handle deleted IDs gracefully
  useEffect(() => {
    if (!ids.length) {
      setVenues([]);
      setLoadingCompare(false);
      setCompareError('');
      return;
    }
    let active = true;
    setLoadingCompare(true);
    setCompareError('');
    api
      .get('/venues', { params: { ids: ids.join(','), limit: 50 } })
      .then((r) => {
        if (!active) return;
        const fetched = Array.isArray(r.data?.items) ? r.data.items : [];
        const byId = new Map(fetched.map((v) => [v._id, v]));
        const ordered = ids.map((id) => byId.get(id)).filter(Boolean);
        setVenues(ordered);
        if (ordered.length < ids.length) {
          pruneMissing(ordered.map((v) => v._id));
          toast('Removed unavailable venues from compare');
        }
      })
      .catch(() => {
        if (active) setCompareError('Could not load compared venues.');
      })
      .finally(() => {
        if (active) setLoadingCompare(false);
      });
    return () => {
      active = false;
    };
  }, [ids, pruneMissing]);

  // Load hearted venues for Shortlist tab
  useEffect(() => {
    if (!wishlistIds.length) {
      setShortlistVenues([]);
      setLoadingShortlist(false);
      return;
    }
    let active = true;
    setLoadingShortlist(true);
    api
      .get('/venues', { params: { ids: wishlistIds.join(','), limit: 50 } })
      .then((r) => {
        if (!active) return;
        const fetched = Array.isArray(r.data?.items) ? r.data.items : [];
        const byId = new Map(fetched.map((v) => [v._id, v]));
        const ordered = wishlistIds.map((id) => byId.get(id)).filter(Boolean);
        setShortlistVenues(ordered);
        if (ordered.length < wishlistIds.length) {
          pruneWishlist(ordered.map((v) => v._id));
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingShortlist(false);
      });
    return () => {
      active = false;
    };
  }, [wishlistIds, pruneWishlist]);

  const fetchCatalog = useCallback(
    async (pageNum = 1, append = false) => {
      if (append) setLoadingMore(true);
      else setLoadingCatalog(true);
      try {
        const params = {
          page: pageNum,
          limit: 6,
          sort: filters.sort || 'popular',
        };
        if (filters.q.trim()) params.q = filters.q.trim();
        if (filters.city) params.city = filters.city;
        if (filters.type) params.type = filters.type;
        if (filters.minCapacity) params.minCapacity = filters.minCapacity;
        if (filters.amenities.length > 0) params.amenities = filters.amenities.join(',');

        const r = await api.get('/venues', { params });
        const d = r.data || { items: [], page: 1, pages: 1, total: 0 };
        setCatalog((prev) => ({
          items: append ? [...prev.items, ...(d.items || [])] : d.items || [],
          page: d.page || pageNum,
          pages: d.pages || 1,
          total: d.total || 0,
        }));
      } catch {
        // leave existing catalog state on transient error
      } finally {
        setLoadingCatalog(false);
        setLoadingMore(false);
      }
    },
    [filters]
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchCatalog(1, false);
    }, 200);
    return () => window.clearTimeout(timer);
  }, [fetchCatalog]);

  const toggleFilterAmenity = (amenity) => {
    setFilters((prev) => {
      const exists = prev.amenities.includes(amenity);
      return {
        ...prev,
        amenities: exists ? prev.amenities.filter((a) => a !== amenity) : [...prev.amenities, amenity],
      };
    });
  };

  const scrollToAddPanel = () => {
    setTab('compare');
    window.setTimeout(() => {
      document.getElementById('add-venues-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  // Compute comparison rows + amenity matrix
  const allAmenities = useMemo(() => {
    const set = new Set();
    venues.forEach((v) => (v.amenities || []).forEach((a) => set.add(a)));
    return [...set];
  }, [venues]);

  const visibleAmenities = useMemo(() => {
    if (!onlyDiff || venues.length < 2) return allAmenities;
    return allAmenities.filter((am) => {
      const flags = venues.map((v) => (v.amenities || []).includes(am));
      return !allValuesSame(flags);
    });
  }, [allAmenities, onlyDiff, venues]);

  const comparisonRows = useMemo(() => {
    const baseRows = [
      {
        key: 'city',
        label: 'City',
        values: venues.map((v) => v.city || '—'),
        render: (v) => <span className="font-medium text-maroon">{v.city}</span>,
      },
      {
        key: 'type',
        label: 'Venue Type',
        values: venues.map((v) => (v.type === 'fort-heritage-resort' ? 'Royal Heritage' : 'Hotel')),
        render: (v) => (
          <span className="inline-flex items-center gap-1 rounded-full bg-blush px-2.5 py-0.5 text-xs font-medium text-maroon">
            <Building2 size={12} className="text-gold" />
            {v.type === 'fort-heritage-resort' ? 'Royal Heritage' : 'Hotel'}
          </span>
        ),
      },
      {
        key: 'capacity',
        label: 'Guest Capacity',
        values: venues.map((v) => `${v.capacityMin}-${v.capacityMax}`),
        render: (v) => (
          <span className="font-medium text-wine">
            {v.capacityMin}–{v.capacityMax} guests
          </span>
        ),
      },
      {
        key: 'rooms',
        label: 'Rooms',
        values: venues.map((v) => Number(v.rooms || 0)),
        render: (v) => <span>{v.rooms} rooms</span>,
      },
      {
        key: 'rating',
        label: 'Rating',
        values: venues.map((v) => Number(v.rating || 4.5).toFixed(1)),
        render: (v) => (
          <span className="inline-flex items-center gap-1 font-semibold text-maroon">
            <Star size={14} className="fill-[#C9A24B] text-[#C9A24B]" />
            {Number(v.rating || 4.5).toFixed(1)}
          </span>
        ),
      },
    ];

    return baseRows.filter((row) => {
      if (!onlyDiff || venues.length < 2) return true;
      return !allValuesSame(row.values);
    });
  }, [venues, onlyDiff]);

  const showAmenitiesRow = useMemo(() => {
    if (!onlyDiff || venues.length < 2) return true;
    return visibleAmenities.length > 0;
  }, [onlyDiff, venues.length, visibleAmenities.length]);

  const slots = useMemo(() => Array.from({ length: MAX_COMPARE }, (_, idx) => venues[idx] || null), [venues]);

  const filterPanelBody = (
    <div className="space-y-4">
      <div>
        <label className="mb-1 block text-xs font-medium text-wine/75">Search by name</label>
        <div className="relative">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gold" />
          <input
            placeholder="Palace, fort, resort..."
            value={filters.q}
            onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
            className="pl-9"
          />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-wine/75">Rajasthan City</label>
        <select value={filters.city} onChange={(e) => setFilters((f) => ({ ...f, city: e.target.value }))}>
          <option value="">All cities</option>
          {cities.map((c) => (
            <option key={c._id} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-wine/75">Venue Style</label>
        <select value={filters.type} onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value }))}>
          <option value="">All styles</option>
          <option value="hotel">Hotel</option>
          <option value="fort-heritage-resort">Royal Heritage</option>
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-wine/75">Guest Capacity</label>
        <select
          value={filters.minCapacity}
          onChange={(e) => setFilters((f) => ({ ...f, minCapacity: e.target.value }))}
        >
          <option value="">Any guest count</option>
          <option value="100">100+ guests</option>
          <option value="200">200+ guests</option>
          <option value="350">350+ guests</option>
          <option value="500">500+ guests</option>
        </select>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-wine/75">Sort by</label>
        <select value={filters.sort} onChange={(e) => setFilters((f) => ({ ...f, sort: e.target.value }))}>
          <option value="popular">Popular</option>
          <option value="newest">Newest</option>
          <option value="capacity-desc">Largest capacity</option>
        </select>
      </div>

      <div>
        <p className="mb-2 text-xs font-medium text-wine/75">Amenities</p>
        <div className="flex flex-wrap gap-1.5">
          {FILTER_AMENITIES.map((am) => {
            const active = filters.amenities.includes(am);
            return (
              <button
                key={am}
                type="button"
                onClick={() => toggleFilterAmenity(am)}
                className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition ${
                  active
                    ? 'border-maroon bg-maroon text-cream'
                    : 'border-gold/40 bg-cream text-wine hover:border-maroon/60'
                }`}
              >
                {am}
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={() => setFilters(DEFAULT_COMPARE_FILTERS)}
        className="btn-outline w-full py-2 text-xs"
      >
        Reset filters
      </button>
    </div>
  );

  return (
    <div>
      <Helmet>
        <title>Compare &amp; Shortlist · Palace Vows</title>
        <meta
          name="description"
          content="Compare up to 4 Rajasthan wedding venues side by side across city, capacity, rooms, and amenities."
        />
      </Helmet>

      {/* HERO HEADER */}
      <section className="bg-wine py-11 text-cream">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-4 px-4">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.3em] text-goldLight">
              <GitCompare size={14} /> SIDE-BY-SIDE PLANNER
            </p>
            <h1 className="mt-2 font-playfair text-3xl font-bold sm:text-4xl md:text-5xl">
              Compare &amp; Shortlist
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-cream/85">
              Compare up to 4 Rajasthan properties across spaces, guest capacity, rooms, and amenities with your family.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full border border-goldLight/60 bg-maroon px-4 py-1.5 text-xs font-semibold text-goldLight">
              {venues.length} of {MAX_COMPARE} selected
            </span>
            {ids.length > 0 && (
              <button
                type="button"
                onClick={clear}
                className="rounded-full border border-cream/35 px-4 py-1.5 text-xs font-medium text-cream transition hover:bg-maroon"
              >
                Clear All
              </button>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8">
        {/* 4 SLOT CARDS */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {slots.map((v, idx) =>
            v ? (
              <div
                key={v._id}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-gold/35 bg-white shadow-card"
              >
                <div className="relative h-28 overflow-hidden sm:h-32">
                  <LazyImage
                    src={v.images?.[0]?.url}
                    alt={v.name}
                    width={500}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeFromCompare(v._id)}
                    aria-label={`Remove ${v.name}`}
                    title="Remove from compare"
                    className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-maroon shadow transition hover:bg-maroon hover:text-cream"
                  >
                    <X size={14} />
                  </button>
                </div>
                <div className="p-3">
                  <Link
                    to={`/venues/${v.slug}`}
                    className="block truncate font-playfair text-base font-semibold text-maroon hover:underline"
                  >
                    {v.name}
                  </Link>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-wine/70">
                    <MapPin size={12} className="shrink-0 text-gold" />
                    <span className="truncate">{v.city}</span>
                  </p>
                </div>
              </div>
            ) : (
              <button
                key={`empty-${idx}`}
                type="button"
                onClick={scrollToAddPanel}
                className="flex min-h-[156px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-gold/45 bg-white/70 p-4 text-center transition hover:border-maroon hover:bg-blush/60"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-blush text-maroon">
                  <Plus size={18} />
                </span>
                <span className="font-playfair text-sm font-semibold text-maroon">Add a venue</span>
                <span className="text-[11px] text-wine/65">Slot {idx + 1} of {MAX_COMPARE}</span>
              </button>
            )
          )}
        </div>

        {/* WORKSPACE TABS */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gold/30 pb-3">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setTab('compare')}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition ${
                tab === 'compare'
                  ? 'bg-maroon text-cream shadow-sm'
                  : 'border border-gold/40 bg-white text-wine hover:bg-blush'
              }`}
            >
              <GitCompare size={15} /> Compare Table ({venues.length}/{MAX_COMPARE})
            </button>
            <button
              type="button"
              onClick={() => setTab('shortlist')}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition ${
                tab === 'shortlist'
                  ? 'bg-maroon text-cream shadow-sm'
                  : 'border border-gold/40 bg-white text-wine hover:bg-blush'
              }`}
            >
              <Heart size={15} className={tab === 'shortlist' ? 'fill-gold text-gold' : 'text-maroon'} />
              Shortlist ({wishlistIds.length})
            </button>
          </div>

          {tab === 'compare' && venues.length >= 2 && (
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-gold/40 bg-white px-4 py-1.5 text-xs font-medium text-wine shadow-sm">
              <input
                type="checkbox"
                className="h-4 w-4 w-auto cursor-pointer accent-maroon"
                checked={onlyDiff}
                onChange={(e) => setOnlyDiff(e.target.checked)}
              />
              Show only differences
            </label>
          )}
        </div>

        {compareError && (
          <div className="rounded-2xl border border-maroon/30 bg-white p-4 text-sm text-maroon">
            {compareError}
          </div>
        )}

        {tab === 'compare' ? (
          <div className="space-y-10">
            {loadingCompare ? (
              <Spinner />
            ) : venues.length === 0 ? (
              <div className="space-y-4 rounded-3xl border border-gold/25 bg-white p-8 text-center shadow-card">
                <EmptyState
                  title="Your compare table is empty"
                  text="Pick up to 4 Rajasthan venues from the Add Venues explorer below or your Shortlist tab."
                />
                <button type="button" onClick={scrollToAddPanel} className="btn-gold">
                  <Plus size={16} /> Browse Venues to Add
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {venues.length === 1 && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/40 bg-blush px-5 py-3 text-sm text-maroon">
                    <span>You have 1 venue selected. Add up to 3 more below to compare side by side.</span>
                    <button type="button" onClick={scrollToAddPanel} className="font-semibold underline">
                      Add more venues ↓
                    </button>
                  </div>
                )}

                <div className="overflow-x-auto rounded-3xl border border-gold/25 bg-white shadow-card">
                  <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                    <thead>
                      <tr className="border-b border-blush align-top">
                        <th className="sticky left-0 z-10 w-40 min-w-[140px] border-r border-gold/25 bg-[#FBEFEF] p-4 font-playfair text-base text-maroon sm:w-48">
                          Venue
                        </th>
                        {venues.map((v) => (
                          <th key={v._id} className="min-w-[210px] p-4 font-normal">
                            <div className="relative overflow-hidden rounded-xl">
                              <LazyImage
                                src={v.images?.[0]?.url}
                                alt={v.name}
                                width={600}
                                className="h-32 w-full object-cover sm:h-36"
                              />
                              <button
                                type="button"
                                onClick={() => removeFromCompare(v._id)}
                                aria-label={`Remove ${v.name} from compare`}
                                className="absolute right-2 top-2 rounded-full bg-white/95 p-1.5 text-maroon shadow hover:bg-maroon hover:text-cream"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                            <Link
                              to={`/venues/${v.slug}`}
                              className="mt-3 block font-playfair text-lg font-semibold text-maroon hover:underline"
                            >
                              {v.name}
                            </Link>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-blush">
                      {comparisonRows.map((row) => {
                        const differs = venues.length >= 2 && !allValuesSame(row.values);
                        return (
                          <tr key={row.key} className={differs ? 'bg-gold/[0.04]' : ''}>
                            <td className="sticky left-0 z-10 border-r border-gold/25 bg-[#FBEFEF] p-4 font-medium text-wine/85">
                              <span>{row.label}</span>
                              {differs && (
                                <span className="ml-1.5 inline-block h-1.5 w-1.5 rounded-full bg-gold align-middle" />
                              )}
                            </td>
                            {venues.map((v) => (
                              <td key={v._id} className="p-4">
                                {row.render(v)}
                              </td>
                            ))}
                          </tr>
                        );
                      })}

                      {showAmenitiesRow && (
                        <tr className="align-top">
                          <td className="sticky left-0 z-10 border-r border-gold/25 bg-[#FBEFEF] p-4 font-medium text-wine/85">
                            Amenities
                          </td>
                          {venues.map((v) => {
                            const hasSet = new Set(v.amenities || []);
                            return (
                              <td key={v._id} className="p-4">
                                {visibleAmenities.length === 0 ? (
                                  <span className="text-xs text-wine/60">—</span>
                                ) : (
                                  <ul className="space-y-1.5">
                                    {visibleAmenities.map((am) => {
                                      const present = hasSet.has(am);
                                      return (
                                        <li
                                          key={am}
                                          className={`flex items-center gap-1.5 text-xs ${
                                            present ? 'font-medium text-wine' : 'text-wine/40 line-through'
                                          }`}
                                        >
                                          {present ? (
                                            <Check size={14} className="shrink-0 text-emerald-600" />
                                          ) : (
                                            <X size={14} className="shrink-0 text-wine/35" />
                                          )}
                                          <span>{am}</span>
                                        </li>
                                      );
                                    })}
                                  </ul>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      )}

                      <tr>
                        <td className="sticky left-0 z-10 border-r border-gold/25 bg-[#FBEFEF] p-4 font-medium text-wine/85">
                          Next Steps
                        </td>
                        {venues.map((v) => (
                          <td key={v._id} className="p-4">
                            <div className="flex flex-col gap-2">
                              <Link
                                to={`/get-quote?venue=${encodeURIComponent(v.name)}&city=${encodeURIComponent(
                                  v.city || ''
                                )}`}
                                className="btn-gold justify-center px-3 py-2 text-xs"
                              >
                                <Sparkles size={13} /> Request Price
                              </Link>
                              <Link
                                to={`/venues/${v.slug}`}
                                className="btn-outline justify-center px-3 py-2 text-xs"
                              >
                                View venue
                              </Link>
                            </div>
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ADD VENUES PANEL WITH FILTER SIDEBAR / DRAWER */}
            <section id="add-venues-panel" className="scroll-mt-24 space-y-5 border-t border-gold/30 pt-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.25em] text-gold">EXPLORE &amp; ADD</p>
                  <h2 className="mt-1 font-playfair text-2xl text-maroon sm:text-3xl">
                    Add venues to your comparison
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen((v) => !v)}
                  className="btn-outline text-xs lg:hidden"
                >
                  <SlidersHorizontal size={14} /> {mobileFiltersOpen ? 'Hide Filters' : 'Filters'}
                </button>
              </div>

              <div className="grid items-start gap-6 lg:grid-cols-[270px_1fr]">
                {/* Filter sidebar (desktop always open, mobile drawer toggle) */}
                <aside
                  className={`rounded-3xl border border-gold/25 bg-white p-5 shadow-card lg:sticky lg:top-24 lg:block ${
                    mobileFiltersOpen ? 'block' : 'hidden'
                  }`}
                >
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-playfair text-lg font-semibold text-maroon">Filter Venues</h3>
                    <span className="text-xs text-wine/65">{catalog.total} found</span>
                  </div>
                  {filterPanelBody}
                </aside>

                {/* Results grid */}
                <div>
                  {loadingCatalog ? (
                    <Spinner />
                  ) : catalog.items.length === 0 ? (
                    <EmptyState
                      title="No venues match your filters"
                      text="Try clearing a filter or selecting a different city."
                    />
                  ) : (
                    <>
                      <div className="grid gap-4 sm:grid-cols-2">
                        {catalog.items.map((v) => {
                          const compared = isCompared(v._id);
                          const loved = isWishlisted(v._id);
                          return (
                            <article
                              key={v._id}
                              className="flex flex-col overflow-hidden rounded-2xl border border-gold/25 bg-white shadow-card transition hover:-translate-y-0.5 hover:shadow-lg sm:flex-row"
                            >
                              <Link to={`/venues/${v.slug}`} className="relative h-40 shrink-0 sm:h-auto sm:w-36">
                                <img
                                  src={mediaUrl(v.images?.[0]?.url, 500)}
                                  alt={v.name}
                                  loading="lazy"
                                  onError={onImgError}
                                  className="h-full w-full object-cover"
                                />
                              </Link>
                              <div className="flex flex-1 flex-col justify-between p-4">
                                <div>
                                  <div className="flex items-start justify-between gap-2">
                                    <Link
                                      to={`/venues/${v.slug}`}
                                      className="font-playfair text-lg font-semibold leading-snug text-maroon hover:underline"
                                    >
                                      {v.name}
                                    </Link>
                                    <button
                                      type="button"
                                      onClick={() => toggleVenue(v._id)}
                                      aria-label={loved ? `Remove ${v.name} from shortlist` : `Shortlist ${v.name}`}
                                      className="rounded-full p-1.5 text-maroon transition hover:bg-blush"
                                    >
                                      <Heart size={16} className={loved ? 'fill-maroon text-maroon' : 'text-maroon'} />
                                    </button>
                                  </div>
                                  <p className="mt-1 flex items-center gap-1 text-xs text-wine/75">
                                    <MapPin size={12} className="text-gold" /> {v.city} ·{' '}
                                    <Users size={12} className="text-gold" /> {v.capacityMin}–{v.capacityMax}
                                  </p>
                                </div>

                                <div className="mt-3 flex flex-wrap gap-2">
                                  <button
                                    type="button"
                                    onClick={() => (compared ? removeFromCompare(v._id) : addToCompare(v._id))}
                                    className={`flex-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                                      compared
                                        ? 'border border-maroon bg-maroon text-cream hover:bg-wine'
                                        : 'bg-gradient-to-r from-[#C9A24B] to-[#E2C275] text-wine hover:brightness-95'
                                    }`}
                                  >
                                    {compared ? 'In compare ✓' : '+ Add to compare'}
                                  </button>
                                  <Link
                                    to={`/venues/${v.slug}`}
                                    className="rounded-full border border-gold/50 px-3 py-1.5 text-xs font-medium text-maroon hover:bg-blush"
                                  >
                                    View
                                  </Link>
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </div>

                      {catalog.page < catalog.pages && (
                        <div className="mt-6 text-center">
                          <button
                            type="button"
                            disabled={loadingMore}
                            onClick={() => fetchCatalog(catalog.page + 1, true)}
                            className="btn-outline px-6 py-2.5 text-xs"
                          >
                            {loadingMore
                              ? 'Loading…'
                              : `Load more venues (${catalog.items.length} of ${catalog.total})`}
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            </section>
          </div>
        ) : (
          /* SHORTLIST TAB */
          <div>
            {loadingShortlist ? (
              <Spinner />
            ) : shortlistVenues.length === 0 ? (
              <div className="space-y-4 rounded-3xl border border-gold/25 bg-white p-8 text-center shadow-card">
                <EmptyState
                  title="No shortlisted venues yet"
                  text="Tap the heart icon on any venue card or inside Add Venues to build your shortlist."
                />
                <button type="button" onClick={scrollToAddPanel} className="btn-gold">
                  Explore Venues
                </button>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {shortlistVenues.map((v) => {
                  const compared = isCompared(v._id);
                  return (
                    <article
                      key={v._id}
                      className="flex flex-col overflow-hidden rounded-3xl border border-gold/25 bg-white shadow-card"
                    >
                      <div className="relative h-48 overflow-hidden">
                        <LazyImage
                          src={v.images?.[0]?.url}
                          alt={v.name}
                          width={700}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => toggleVenue(v._id)}
                          aria-label={`Remove ${v.name} from shortlist`}
                          className="absolute right-3 top-3 rounded-full bg-white/95 p-2 text-maroon shadow transition hover:scale-105"
                        >
                          <Heart size={16} className="fill-maroon text-maroon" />
                        </button>
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <Link
                          to={`/venues/${v.slug}`}
                          className="font-playfair text-xl font-semibold text-maroon hover:underline"
                        >
                          {v.name}
                        </Link>
                        <p className="mt-1 flex items-center gap-2 text-xs text-wine/75">
                          <span className="inline-flex items-center gap-1">
                            <MapPin size={13} className="text-gold" /> {v.city}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Users size={13} className="text-gold" /> {v.capacityMin}–{v.capacityMax} guests
                          </span>
                        </p>
                        <div className="mt-auto flex flex-wrap gap-2 pt-4">
                          <button
                            type="button"
                            onClick={() => (compared ? removeFromCompare(v._id) : addToCompare(v._id))}
                            className={`flex-1 rounded-full px-4 py-2 text-xs font-semibold transition ${
                              compared
                                ? 'bg-maroon text-cream hover:bg-wine'
                                : 'bg-gradient-to-r from-[#C9A24B] to-[#E2C275] text-wine hover:brightness-95'
                            }`}
                          >
                            {compared ? 'In compare ✓' : '+ Add to compare'}
                          </button>
                          <Link
                            to={`/venues/${v.slug}`}
                            className="btn-outline px-4 py-2 text-xs"
                          >
                            View
                          </Link>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
