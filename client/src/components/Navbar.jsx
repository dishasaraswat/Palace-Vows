import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, Heart, LogOut, Menu, UserRound, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';

function Drop({ label, children }) {
  return (
    <div className="group relative">
      <button className="flex items-center gap-1 text-sm font-medium text-wine hover:text-maroon">
        {label} <ChevronDown size={14} />
      </button>
      <div className="invisible absolute left-0 top-full z-40 min-w-[220px] translate-y-2 rounded-2xl bg-white p-2 opacity-0 shadow-card transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
        {children}
      </div>
    </div>
  );
}

const item = 'block rounded-xl px-3 py-2 text-sm text-wine hover:bg-blush';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count } = useWishlist();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const onLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-50 border-b border-blush/80 bg-cream/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-maroon font-playfair text-lg text-gold">
            C
          </span>
          <span>
            <span className="block font-playfair text-lg leading-none text-maroon">Colors Events</span>
            <span className="text-[11px] tracking-[0.18em] text-gold">PLAN • CHERISH</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          <Drop label="Wedding Venue">
            <Link className={item} to="/venues/hotel">
              Hotel
            </Link>
            <Link className={item} to="/venues/fort-heritage-resort">
              Fort / Heritage / Resort
            </Link>
            <Link className={item} to="/compare">
              Compare Shortlist
            </Link>
          </Drop>
          <Drop label="Vendor">
            <Link className={item} to="/vendors/photographer">
              Photographer
            </Link>
            <Link className={item} to="/vendors/wedding-favor">
              Wedding Favor
            </Link>
            <Link className={item} to="/join-network">
              Join the Network
            </Link>
          </Drop>
          <NavLink to="/contact" className="text-sm font-medium text-wine hover:text-maroon">
            Contact Us
          </NavLink>
        </nav>

        <div className="flex items-center gap-3">
          <Link to="/wishlist" className="relative rounded-full p-2 hover:bg-blush" aria-label="Wishlist">
            <Heart size={20} className="text-maroon" />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] text-wine">
                {count}
              </span>
            )}
          </Link>
          {user ? (
            <div className="flex items-center gap-1">
              <Link to="/account" className="rounded-full p-2 hover:bg-blush" aria-label="Account">
                <UserRound size={20} className="text-maroon" />
              </Link>
              <button onClick={onLogout} className="rounded-full p-2 hover:bg-blush" aria-label="Logout">
                <LogOut size={20} className="text-maroon" />
              </button>
            </div>
          ) : (
            <Link to="/login" className="rounded-full p-2 hover:bg-blush" aria-label="Login">
              <UserRound size={20} className="text-maroon" />
            </Link>
          )}
          <button className="md:hidden" onClick={() => setOpen((v) => !v)} aria-label="Menu">
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {open && (
        <div className="space-y-2 border-t border-blush px-4 py-4 md:hidden">
          <p className="text-xs uppercase tracking-widest text-gold">Wedding Venue</p>
          <Link to="/venues/hotel" onClick={() => setOpen(false)} className="block py-1">
            Hotel
          </Link>
          <Link to="/venues/fort-heritage-resort" onClick={() => setOpen(false)} className="block py-1">
            Fort / Heritage / Resort
          </Link>
          <Link to="/compare" onClick={() => setOpen(false)} className="block py-1">
            Compare Shortlist
          </Link>
          <p className="pt-2 text-xs uppercase tracking-widest text-gold">Vendor</p>
          <Link to="/vendors/photographer" onClick={() => setOpen(false)} className="block py-1">
            Photographer
          </Link>
          <Link to="/vendors/wedding-favor" onClick={() => setOpen(false)} className="block py-1">
            Wedding Favor
          </Link>
          <Link to="/join-network" onClick={() => setOpen(false)} className="block py-1">
            Join the Network
          </Link>
          <Link to="/contact" onClick={() => setOpen(false)} className="block py-1">
            Contact Us
          </Link>
        </div>
      )}
    </header>
  );
}
