import { Link } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';

export default function Footer() {
  const s = useSettings() || {};
  return (
    <footer className="mt-16 border-t border-blush bg-wine pb-28 text-cream md:pb-0 print:hidden">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-4">
        <div>
          <p className="font-playfair text-2xl text-gold">Palace Vows</p>
          <p className="mt-1 text-xs tracking-[0.2em] text-gold/80">PLAN • CHERISH</p>
          <p className="mt-4 text-sm text-cream/80">
            Rajasthan-only wedding venues and vendors, chosen for courtyards, colour, and calm planning.
          </p>
        </div>
        <div>
          <p className="mb-3 font-playfair text-lg">Explore</p>
          <div className="space-y-2 text-sm text-cream/80">
            <Link className="block hover:text-gold" to="/venues">
              All venues
            </Link>
            <Link className="block hover:text-gold" to="/venues/hotel">
              Hotels
            </Link>
            <Link className="block hover:text-gold" to="/venues/royal-heritage">
              Royal Heritage
            </Link>
            <Link className="block hover:text-gold" to="/vendors/photographer">
              Photographers
            </Link>
          </div>
        </div>
        <div>
          <p className="mb-3 font-playfair text-lg">House</p>
          <div className="space-y-2 text-sm text-cream/80">
            <Link className="block hover:text-gold" to="/about-us">
              About Us
            </Link>
            <Link className="block hover:text-gold" to="/plan/budget-calculator">
              Budget Calculator
            </Link>
            <Link className="block hover:text-gold" to="/contact">
              Contact Us
            </Link>
            <Link className="block font-medium text-gold hover:underline" to="/get-quote">
              Get Free Quote
            </Link>
            <Link className="block hover:text-gold" to="/privacy">
              Privacy
            </Link>
            <Link className="block hover:text-gold" to="/terms">
              Terms
            </Link>
            {s.quoteFormMode === 'google' &&
              s.googleFormUrl &&
              /^https:\/\/docs\.google\.com\/forms/i.test(s.googleFormUrl) && (
                <a className="block text-gold hover:underline" href={s.googleFormUrl} target="_blank" rel="noreferrer">
                  {s.googleFormTitle || 'Wedding Planning Form'}
                </a>
              )}
          </div>
        </div>
        <div className="text-sm text-cream/80">
          <p className="mb-3 font-playfair text-lg text-cream">Visit</p>
          <p>{s.address}</p>
          <p className="mt-2">{s.phone}</p>
          <p>{s.email}</p>
          <div className="mt-3 flex gap-3 text-gold">
            {s.socials?.instagram && (
              <a href={s.socials.instagram} target="_blank" rel="noreferrer">
                Instagram
              </a>
            )}
            {s.socials?.facebook && (
              <a href={s.socials.facebook} target="_blank" rel="noreferrer">
                Facebook
              </a>
            )}
            {s.socials?.youtube && (
              <a href={s.socials.youtube} target="_blank" rel="noreferrer">
                YouTube
              </a>
            )}
          </div>
        </div>
      </div>
      <p className="border-t border-cream/10 py-4 text-center text-xs text-cream/60">
        © {new Date().getFullYear()} Palace Vows. Crafted for Rajasthan weddings.
      </p>
    </footer>
  );
}
