import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Heart, LogOut, Menu, UserRound, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';

const HERO_ROUTES = new Set(['/', '/about', '/about-us']);

const DROPDOWN_GROUPS = [
  {
    key: 'venue',
    label: 'Wedding Venue',
    match: (p) => p.startsWith('/venues') || p === '/compare',
    items: [
      {
        to: '/venues/hotel',
        title: 'Hotels',
        desc: 'Grand city hotels for large wedding functions',
      },
      {
        to: '/venues/royal-heritage',
        title: 'Royal Heritage',
        desc: 'Palaces, forts and heritage resorts with a royal setting',
      },
      {
        to: '/compare',
        title: 'Compare Shortlist',
        desc: 'Save favourites and compare up to 3 side by side',
      },
    ],
  },
  {
    key: 'vendor',
    label: 'Vendor',
    match: (p) => p.startsWith('/vendors') || p === '/join-network',
    items: [
      {
        to: '/vendors/photographer',
        title: 'Photographer',
        desc: 'Wedding photographers and filmmakers across Rajasthan',
      },
      {
        to: '/vendors/wedding-favor',
        title: 'Wedding Favor',
        desc: 'Return gifts and hampers your guests will remember',
      },
      {
        to: '/join-network',
        title: 'Join the Network',
        desc: 'List your business and get wedding enquiries',
      },
    ],
  },
  {
    key: 'plan',
    label: 'Plan',
    match: (p) => p.startsWith('/plan'),
    items: [
      {
        to: '/plan/budget-calculator',
        title: 'Budget Calculator',
        desc: 'Estimate your wedding cost in minutes',
      },
    ],
  },
];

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
    <div
      ref={ref}
      className="group relative"
      onMouseLeave={() => setTapOpen(false)}
    >
      <button
        type="button"
        aria-expanded={tapOpen}
        onClick={() => setTapOpen((v) => !v)}
        className={`flex items-center gap-1 whitespace-nowrap text-sm font-medium transition ${
          active ? 'text-gold' : 'text-cream/95 hover:text-gold'
        }`}
      >
        {group.label}{' '}
        <ChevronDown
          size={14}
          className={`transition-transform duration-200 group-hover:rotate-180 ${tapOpen ? 'rotate-180' : ''}`}
        />
      </button>

      <div
        className={`absolute left-0 top-full z-40 pt-2 transition duration-200 ${
          tapOpen
            ? 'visible translate-y-0 opacity-100'
            : 'invisible translate-y-2 opacity-0 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100'
        }`}
      >
        <div className="min-w-[330px] rounded-2xl border border-gold/20 bg-white p-2.5 shadow-xl">
          {group.items.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setTapOpen(false)}
              className="block rounded-xl px-3.5 py-2.5 transition hover:bg-blush"
            >
              <span className="block text-sm font-semibold text-maroon">{item.title}</span>
              <span className="mt-0.5 block text-xs leading-snug text-wine/65">{item.desc}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useWishlist();
  const navigate = useNavigate();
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

  const onLogout = () => {
    logout();
    navigate('/login');
  };

  const solid = !hasHero || scrolled || open;
  const positionClass = hasHero ? 'fixed left-0 right-0 top-0' : 'sticky top-0';
  const bgClass = solid
    ? 'bg-wine text-cream shadow-lg border-b border-gold/20'
    : 'bg-gradient-to-b from-black/50 to-transparent text-cream border-b border-transparent';

  const navLinkClass = ({ isActive }) =>
    `whitespace-nowrap text-sm font-medium transition ${
      isActive ? 'text-gold font-semibold' : 'text-cream/95 hover:text-gold'
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `block rounded-xl px-3 py-2 transition ${
      isActive ? 'bg-maroon text-gold' : 'text-cream hover:bg-maroon/60'
    }`;

  return (
    <header className={`${positionClass} z-50 transition-all duration-300 print:hidden ${bgClass}`}>
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/50 bg-maroon font-playfair text-lg text-gold shadow-sm">
            P
          </span>
          <span>
            <span className="block whitespace-nowrap font-playfair text-lg leading-none text-cream">Palace Vows</span>
            <span className="block whitespace-nowrap text-[11px] tracking-[0.18em] text-gold">PLAN • CHERISH</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 lg:gap-7 md:flex">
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

        <div className="flex items-center gap-2">
          <Link
            to="/get-quote"
            className="hidden whitespace-nowrap items-center rounded-full bg-gold px-4 py-2 text-xs font-semibold text-wine shadow-sm transition hover:bg-cream sm:inline-flex"
          >
            Get Free Quote
          </Link>
          <Link
            to="/wishlist"
            className="relative rounded-full p-2 text-cream transition hover:bg-maroon/70 hover:text-gold"
            aria-label="Wishlist"
          >
            <Heart size={20} />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-wine">
                {count}
              </span>
            )}
          </Link>
          {user ? (
            <div className="flex items-center gap-1">
              <Link
                to="/account"
                className="rounded-full p-2 text-cream transition hover:bg-maroon/70 hover:text-gold"
                aria-label="Account"
              >
                <UserRound size={20} />
              </Link>
              <button
                type="button"
                onClick={onLogout}
                className="rounded-full p-2 text-cream transition hover:bg-maroon/70 hover:text-gold"
                aria-label="Logout"
              >
                <LogOut size={20} />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="rounded-full p-2 text-cream transition hover:bg-maroon/70 hover:text-gold"
              aria-label="Login"
            >
              <UserRound size={20} />
            </Link>
          )}
          <button
            type="button"
            className="rounded-full p-2 text-cream transition hover:bg-maroon/70 hover:text-gold md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="max-h-[82vh] space-y-2 overflow-y-auto border-t border-gold/20 bg-wine px-4 py-4 text-cream md:hidden">
          {DROPDOWN_GROUPS.map((group) => {
            const isOpen = mobileGroup === group.key;
            return (
              <div key={group.key} className="rounded-xl bg-maroon/30">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setMobileGroup(isOpen ? '' : group.key)}
                  className="flex w-full items-center justify-between px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-widest text-gold"
                >
                  <span>{group.label}</span>
                  <ChevronDown
                    size={15}
                    className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isOpen && (
                  <div className="space-y-1 px-2 pb-2">
                    {group.items.map((item) => (
                      <NavLink key={item.to} to={item.to} className={mobileLinkClass}>
                        <span className="block text-sm font-medium">{item.title}</span>
                        <span className="block text-[11px] text-cream/70">{item.desc}</span>
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          <div className="space-y-1 border-t border-gold/20 pt-2">
            <NavLink to="/about-us" className={mobileLinkClass}>
              <span className="text-sm font-medium">About Us</span>
            </NavLink>
            <NavLink to="/contact" className={mobileLinkClass}>
              <span className="text-sm font-medium">Contact Us</span>
            </NavLink>
            <NavLink
              to="/get-quote"
              className="mt-2 block rounded-full bg-gold px-4 py-2.5 text-center text-xs font-semibold text-wine"
            >
              Get Free Quote
            </NavLink>
          </div>
        </div>
      )}
    </header>
  );
}
