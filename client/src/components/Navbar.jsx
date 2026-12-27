import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Building2,
  Calculator,
  Camera,
  ChevronDown,
  Compass,
  Gift,
  GitCompare,
  Heart,
  HeartHandshake,
  Menu,
  Pencil,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { getInitials, useCustomer } from '../context/CustomerContext';
import { useWishlist } from '../context/WishlistContext';

const HERO_ROUTES = new Set(['/', '/about', '/about-us']);

const DROPDOWN_GROUPS = [
  {
    key: 'venue',
    label: 'Wedding Venue',
    match: (p) => p.startsWith('/venues') || p === '/compare' || p === '/find-my-palace',
    items: [
      {
        to: '/venues',
        icon: Building2,
        title: 'Browse All Venues',
        desc: 'Explore hotels, forts & heritage palaces across Rajasthan',
      },
      {
        to: '/find-my-palace',
        icon: Compass,
        title: 'Find My Palace',
        desc: '4-step quick finder for your 3 best venue matches',
      },
      {
        to: '/compare',
        icon: GitCompare,
        title: 'Compare Shortlist',
        desc: 'Save favourites and compare up to 3 side by side',
      },
    ],
  },
  {
    key: 'vendor',
    label: 'Vendor',
    match: (p) =>
      p.startsWith('/vendors') ||
      p === '/join-network' ||
      p.startsWith('/plan') ||
      p === '/get-quote',
    items: [
      {
        to: '/join-network',
        icon: HeartHandshake,
        title: 'Join the Network',
        desc: 'List your photography or wedding favour studio',
      },
      {
        to: '/plan/budget-calculator',
        icon: Calculator,
        title: 'Budget Calculator',
        desc: 'Estimate your Rajasthan wedding cost in minutes',
      },
      {
        to: '/get-quote',
        icon: Sparkles,
        title: 'Get Free Quote',
        desc: 'Request custom palace pricing within 24 hours',
      },
    ],
    footerLinks: [
      { to: '/vendors/photographer', icon: Camera, label: 'Photographers' },
      { to: '/vendors/wedding-favor', icon: Gift, label: 'Wedding Favors' },
    ],
  },
];

const underlineClass =
  'relative py-1 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:origin-left after:bg-[#C9A24B] after:transition-transform after:duration-200';

function Drop({ group, active, pathname }) {
  const [tapOpen, setTapOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    setTapOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setTapOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  return (
    <div ref={ref} className="group relative" onMouseLeave={() => setTapOpen(false)}>
      <button
        type="button"
        aria-expanded={tapOpen}
        onClick={() => setTapOpen((v) => !v)}
        className={`flex items-center gap-1 whitespace-nowrap text-sm font-medium transition ${underlineClass} ${
          active
            ? 'font-semibold text-[#7B1E3A] after:scale-x-100'
            : 'text-[#5A1428] hover:text-[#7B1E3A] after:scale-x-0 group-hover:after:scale-x-100'
        }`}
      >
        {group.label}{' '}
        <ChevronDown
          size={14}
          className={`text-[#C9A24B] transition-transform duration-200 group-hover:rotate-180 ${
            tapOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      <div
        className={`absolute left-0 top-full z-40 pt-2 transition duration-200 ${
          tapOpen
            ? 'visible translate-y-0 opacity-100'
            : 'invisible translate-y-2 opacity-0 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100'
        }`}
      >
        <div className="min-w-[340px] rounded-2xl border border-[#C9A24B]/40 bg-[#FFF8F1] p-2.5 shadow-xl">
          {group.items.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setTapOpen(false)}
                className="flex items-start gap-3 rounded-xl px-3.5 py-2.5 transition hover:bg-white"
              >
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#FBEFEF] text-[#7B1E3A]">
                  <Icon size={16} />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-[#5A1428]">{item.title}</span>
                  <span className="mt-0.5 block text-xs leading-snug text-[#5A1428]/70">{item.desc}</span>
                </span>
              </Link>
            );
          })}
          {group.footerLinks && (
            <div className="mt-1.5 flex items-center gap-3 border-t border-[#C9A24B]/25 px-3.5 pt-2.5 text-xs font-medium text-[#5A1428]">
              {group.footerLinks.map((fl) => {
                const FIcon = fl.icon;
                return (
                  <Link
                    key={fl.to}
                    to={fl.to}
                    onClick={() => setTapOpen(false)}
                    className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[#7B1E3A] shadow-sm transition hover:bg-[#C9A24B]/20"
                  >
                    <FIcon size={12} className="text-[#C9A24B]" /> {fl.label}
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Navbar() {
  const { profile, openJourney, openProfileEdit } = useCustomer();
  const { count } = useWishlist();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [mobileGroup, setMobileGroup] = useState('venue');
  const [scrolled, setScrolled] = useState(false);

  const hasHero = HERO_ROUTES.has(pathname);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const positionClass = hasHero ? 'fixed left-0 right-0 top-0' : 'sticky top-0';
  const bgClass = `bg-[#FFF8F1]/95 backdrop-blur-md text-[#5A1428] border-b border-[#C9A24B]/45 ${
    scrolled || open || !hasHero ? 'shadow-md' : 'shadow-sm'
  }`;

  const scrollToReviews = () => {
    setOpen(false);
    if (pathname === '/') {
      document.getElementById('reviews')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const navLinkClass = ({ isActive }) =>
    `whitespace-nowrap text-sm font-medium transition ${underlineClass} ${
      isActive
        ? 'font-semibold text-[#7B1E3A] after:scale-x-100'
        : 'text-[#5A1428] hover:text-[#7B1E3A] after:scale-x-0 hover:after:scale-x-100'
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `flex items-start gap-2.5 rounded-xl px-3 py-2 transition ${
      isActive
        ? 'bg-[#FBEFEF] font-semibold text-[#7B1E3A]'
        : 'text-[#5A1428] hover:bg-[#FBEFEF] hover:text-[#7B1E3A]'
    }`;

  return (
    <header className={`${positionClass} z-50 transition-all duration-300 print:hidden ${bgClass}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
        <Link to="/" className="flex min-w-0 shrink-0 items-center gap-2 sm:gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#C9A24B] bg-[#5A1428] font-playfair text-base font-bold text-[#E2C275] shadow-sm sm:h-10 sm:w-10 sm:text-lg">
            P
          </span>
          <span>
            <span className="block whitespace-nowrap font-playfair text-base font-semibold leading-none text-[#5A1428] sm:text-lg">
              Palace Vows
            </span>
            <span className="block whitespace-nowrap text-[10px] font-semibold tracking-[0.14em] text-[#9A7426] sm:text-[11px] sm:tracking-[0.18em]">
              PLAN • CHERISH
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex lg:gap-7">
          {DROPDOWN_GROUPS.map((group) => (
            <Drop key={group.key} group={group} active={group.match(pathname)} pathname={pathname} />
          ))}

          <NavLink to="/about-us" className={navLinkClass}>
            About Us
          </NavLink>

          <NavLink to="/contact" className={navLinkClass}>
            Contact Us
          </NavLink>
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <Link
            to="/#reviews"
            onClick={scrollToReviews}
            className="inline-flex items-center gap-1 rounded-full p-1.5 text-xs font-semibold text-[#5A1428] transition hover:bg-[#FBEFEF] hover:text-[#7B1E3A] sm:px-2.5 sm:py-2"
            aria-label="Reviews"
            title="Couple Reviews"
          >
            <Star size={18} className="fill-[#C9A24B] text-[#C9A24B]" />
            <span className="hidden lg:inline">Reviews</span>
          </Link>

          <Link
            to="/wishlist"
            className="relative rounded-full p-1.5 text-[#5A1428] transition hover:bg-[#FBEFEF] hover:text-[#7B1E3A] sm:p-2"
            aria-label="Wishlist"
            title="Saved Venues"
          >
            <Heart size={20} className="text-[#7B1E3A]" />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gradient-to-r from-[#C9A24B] to-[#E2C275] px-1 text-[10px] font-bold text-[#5A1428]">
                {count}
              </span>
            )}
          </Link>

          {profile ? (
            <button
              type="button"
              onClick={openProfileEdit}
              aria-label="Edit my profile"
              className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#C9A24B]/70 bg-white py-0.5 pl-0.5 pr-1.5 text-xs font-medium text-[#5A1428] shadow-sm transition hover:border-[#C9A24B] hover:bg-[#FBEFEF] sm:gap-2 sm:py-1 sm:pl-1 sm:pr-3"
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[#C9A24B] to-[#E2C275] text-[10px] font-bold text-[#5A1428] sm:h-7 sm:w-7 sm:text-[11px]">
                {getInitials(profile.name)}
              </span>
              <span className="hidden max-w-[110px] truncate text-[#5A1428] sm:inline">{profile.name}</span>
              <Pencil size={11} className="shrink-0 text-[#C9A24B] sm:h-3 sm:w-3" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => openJourney()}
              className="btn-gold hidden whitespace-nowrap px-4 py-2 text-xs text-[#5A1428] sm:inline-flex"
            >
              <Sparkles size={14} /> Start my Wedding Journey
            </button>
          )}

          <button
            type="button"
            className="rounded-full p-1.5 text-[#5A1428] transition hover:bg-[#FBEFEF] hover:text-[#7B1E3A] sm:p-2 md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="max-h-[82vh] space-y-2 overflow-y-auto border-t border-[#C9A24B]/35 bg-[#FFF8F1] px-4 py-4 text-[#5A1428] shadow-lg md:hidden">
          {DROPDOWN_GROUPS.map((group) => {
            const isOpen = mobileGroup === group.key;
            return (
              <div key={group.key} className="rounded-xl border border-[#C9A24B]/25 bg-white">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setMobileGroup(isOpen ? '' : group.key)}
                  className="flex w-full items-center justify-between px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-widest text-[#7B1E3A]"
                >
                  <span>{group.label}</span>
                  <ChevronDown
                    size={15}
                    className={`text-[#C9A24B] transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isOpen && (
                  <div className="space-y-1 px-2 pb-2">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <NavLink key={item.to} to={item.to} className={mobileLinkClass}>
                          <Icon size={16} className="mt-0.5 shrink-0 text-[#C9A24B]" />
                          <span>
                            <span className="block text-sm font-medium">{item.title}</span>
                            <span className="block text-[11px] text-[#5A1428]/70">{item.desc}</span>
                          </span>
                        </NavLink>
                      );
                    })}
                    {group.footerLinks && (
                      <div className="flex flex-wrap gap-2 px-3 pt-1.5">
                        {group.footerLinks.map((fl) => (
                          <Link
                            key={fl.to}
                            to={fl.to}
                            onClick={() => setOpen(false)}
                            className="rounded-full border border-[#C9A24B]/50 bg-[#FFF8F1] px-3 py-1 text-xs font-medium text-[#7B1E3A] hover:bg-[#FBEFEF]"
                          >
                            {fl.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          <div className="space-y-1 rounded-xl border border-[#C9A24B]/25 bg-white p-2">
            <Link
              to="/#reviews"
              onClick={scrollToReviews}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#5A1428] transition hover:bg-[#FBEFEF] hover:text-[#7B1E3A]"
            >
              <Star size={16} className="fill-[#C9A24B] text-[#C9A24B]" />
              <span>Reviews</span>
            </Link>
            <NavLink to="/about-us" className={mobileLinkClass}>
              <span className="text-sm font-medium">About Us</span>
            </NavLink>
            <NavLink to="/contact" className={mobileLinkClass}>
              <span className="text-sm font-medium">Contact Us</span>
            </NavLink>

            {profile && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  openProfileEdit();
                }}
                className="mt-1 flex w-full items-center justify-between rounded-xl border border-[#C9A24B]/40 bg-[#FFF8F1] px-3 py-2 text-left text-xs text-[#5A1428]"
              >
                <span className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-r from-[#C9A24B] to-[#E2C275] text-[10px] font-bold text-[#5A1428]">
                    {getInitials(profile.name)}
                  </span>
                  <span>{profile.name}</span>
                </span>
                <span className="inline-flex items-center gap-1 font-medium text-[#7B1E3A]">
                  <Pencil size={12} className="text-[#C9A24B]" /> Edit Profile
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                openJourney();
              }}
              className="btn-gold mt-2 w-full py-2.5 text-center text-xs text-[#5A1428]"
            >
              <Sparkles size={14} /> Start my Wedding Journey
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
