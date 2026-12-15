import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Heart, LogOut, Menu, UserRound, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';

const HERO_ROUTES = new Set(['/', '/about', '/about-us', '/blog']);

function Drop({ label, children, active }) {
  return (
    <div className="group relative">
      <button
        type="button"
        className={`flex items-center gap-1 text-sm font-medium transition ${
          active ? 'text-gold' : 'text-cream/95 hover:text-gold'
        }`}
      >
        {label} <ChevronDown size={14} />
      </button>
      <div className="invisible absolute left-0 top-full z-40 min-w-[220px] translate-y-2 rounded-2xl bg-white p-2 opacity-0 shadow-card transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
        {children}
      </div>
    </div>
  );
}

const dropItem = 'block rounded-xl px-3 py-2 text-sm text-wine hover:bg-blush hover:text-maroon';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useWishlist();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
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
    `text-sm font-medium transition ${
      isActive ? 'text-gold font-semibold' : 'text-cream/95 hover:text-gold'
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `block rounded-lg px-2 py-1.5 text-sm transition ${
      isActive ? 'bg-maroon text-gold font-semibold' : 'text-cream hover:bg-maroon/60 hover:text-gold'
    }`;

  return (
    <header className={`${positionClass} z-50 transition-all duration-300 ${bgClass}`}>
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

        <nav className="hidden items-center gap-7 md:flex">
          <Drop label="Wedding Venue" active={pathname.startsWith('/venues') || pathname === '/compare'}>
            <Link className={dropItem} to="/venues/hotel">
              Hotel
            </Link>
            <Link className={dropItem} to="/venues/fort-heritage-resort">
              Fort / Heritage / Resort
            </Link>
            <Link className={dropItem} to="/compare">
              Compare Shortlist
            </Link>
          </Drop>

          <Drop label="Vendor" active={pathname.startsWith('/vendors') || pathname === '/join-network'}>
            <Link className={dropItem} to="/vendors/photographer">
              Photographer
            </Link>
            <Link className={dropItem} to="/vendors/wedding-favor">
              Wedding Favor
            </Link>
            <Link className={dropItem} to="/join-network">
              Join the Network
            </Link>
          </Drop>

          <NavLink to="/about-us" className={navLinkClass}>
            About Us
          </NavLink>

          <NavLink to="/blog" className={navLinkClass}>
            Blog
          </NavLink>

          <NavLink to="/contact" className={navLinkClass}>
            Contact Us
          </NavLink>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/get-quote"
            className="hidden items-center rounded-full bg-gold px-4 py-2 text-xs font-semibold text-wine shadow-sm transition hover:bg-cream sm:inline-flex"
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
        <div className="space-y-1 border-t border-gold/20 bg-wine px-4 py-4 text-cream md:hidden">
          <p className="px-2 text-xs uppercase tracking-widest text-gold">Wedding Venue</p>
          <NavLink to="/venues/hotel" className={mobileLinkClass}>
            Hotel
          </NavLink>
          <NavLink to="/venues/fort-heritage-resort" className={mobileLinkClass}>
            Fort / Heritage / Resort
          </NavLink>
          <NavLink to="/compare" className={mobileLinkClass}>
            Compare Shortlist
          </NavLink>

          <p className="px-2 pt-3 text-xs uppercase tracking-widest text-gold">Vendor</p>
          <NavLink to="/vendors/photographer" className={mobileLinkClass}>
            Photographer
          </NavLink>
          <NavLink to="/vendors/wedding-favor" className={mobileLinkClass}>
            Wedding Favor
          </NavLink>
          <NavLink to="/join-network" className={mobileLinkClass}>
            Join the Network
          </NavLink>

          <div className="mt-2 space-y-1 border-t border-gold/20 pt-2">
            <NavLink to="/about-us" className={mobileLinkClass}>
              About Us
            </NavLink>
            <NavLink to="/blog" className={mobileLinkClass}>
              Blog
            </NavLink>
            <NavLink to="/contact" className={mobileLinkClass}>
              Contact Us
            </NavLink>
            <NavLink
              to="/get-quote"
              className="mt-2 block rounded-full bg-gold px-4 py-2 text-center text-xs font-semibold text-wine"
            >
              Get Free Quote
            </NavLink>
          </div>
        </div>
      )}
    </header>
  );
}
