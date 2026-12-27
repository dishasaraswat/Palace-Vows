import { Link, useLocation } from 'react-router-dom';
import { Facebook, Instagram, Mail, MessageCircle, Phone, Sparkles, Youtube } from 'lucide-react';
import { useCustomer } from '../context/CustomerContext';
import { useSettings } from '../context/SettingsContext';

export default function Footer() {
  const s = useSettings() || {};
  const { openJourney } = useCustomer();
  const { pathname } = useLocation();
  const hideJourneyBand = pathname === '/plan/budget-calculator';

  const waDigits = String(s.whatsapp || '').replace(/\D/g, '');
  const waHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
        'Hello Palace Vows, I would like help planning a Rajasthan wedding.'
      )}`
    : '';

  const socialItems = [
    { key: 'instagram', href: s.socials?.instagram, label: 'Instagram', icon: Instagram },
    { key: 'facebook', href: s.socials?.facebook, label: 'Facebook', icon: Facebook },
    { key: 'youtube', href: s.socials?.youtube, label: 'YouTube', icon: Youtube },
    { key: 'whatsapp', href: waHref, label: 'WhatsApp', icon: MessageCircle },
  ].filter((item) => Boolean(item.href));

  return (
    <footer className="mt-16 print:hidden">
      {!hideJourneyBand && (
        <div
          className="px-4 py-10 text-wine"
          style={{ background: 'linear-gradient(135deg, #C9A24B 0%, #E2C275 100%)' }}
        >
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 text-center md:flex-row md:text-left">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-wine/80">
                PLAN • CHERISH
              </p>
              <h2 className="mt-1 font-playfair text-2xl font-bold text-wine md:text-3xl">
                Begin planning your royal Rajasthan wedding today
              </h2>
            </div>
            <button
              type="button"
              onClick={() => openJourney()}
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-wine px-7 py-3.5 text-sm font-semibold text-[#E2C275] shadow-lg transition hover:-translate-y-0.5 hover:bg-maroon"
            >
              <Sparkles size={16} /> Start my Wedding Journey
            </button>
          </div>
        </div>
      )}

      {/* Multi-column Dark Wine Footer */}
      <div className="bg-wine text-cream">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1fr_1.15fr]">
          <div>
            <p className="text-gold-gradient font-playfair text-2xl font-semibold">Palace Vows</p>
            <p className="mt-1 text-xs tracking-[0.2em] text-[#E2C275]">PLAN • CHERISH</p>
            <p className="mt-4 text-sm leading-relaxed text-cream/80">
              Rajasthan-only wedding venues and vetted artisans, curated for sandstone courtyards, lake palaces, and
              calm family planning.
            </p>
          </div>

          <div>
            <p className="mb-3 font-playfair text-lg text-[#E2C275]">Wedding Venue</p>
            <div className="space-y-2 text-sm text-cream/80">
              <Link className="block transition hover:text-[#E2C275]" to="/venues">
                Browse All Venues
              </Link>
              <Link className="block transition hover:text-[#E2C275]" to="/venues/hotel">
                Hotels
              </Link>
              <Link className="block transition hover:text-[#E2C275]" to="/venues/royal-heritage">
                Royal Heritage
              </Link>
              <Link className="block transition hover:text-[#E2C275]" to="/find-my-palace">
                Find My Palace
              </Link>
              <Link className="block transition hover:text-[#E2C275]" to="/compare">
                Compare Shortlist
              </Link>
            </div>
          </div>

          <div>
            <p className="mb-3 font-playfair text-lg text-[#E2C275]">Vendor</p>
            <div className="space-y-2 text-sm text-cream/80">
              <Link className="block transition hover:text-[#E2C275]" to="/vendors/photographer">
                Photographers
              </Link>
              <Link className="block transition hover:text-[#E2C275]" to="/vendors/wedding-favor">
                Wedding Favors
              </Link>
              <Link className="block transition hover:text-[#E2C275]" to="/join-network">
                Join the Network
              </Link>
              <Link className="block transition hover:text-[#E2C275]" to="/plan/budget-calculator">
                Budget Calculator
              </Link>
              <Link className="block transition hover:text-[#E2C275]" to="/get-quote">
                Get Free Quote
              </Link>
            </div>
          </div>

          <div>
            <p className="mb-3 font-playfair text-lg text-[#E2C275]">Company</p>
            <div className="space-y-2 text-sm text-cream/80">
              <Link className="block transition hover:text-[#E2C275]" to="/about-us">
                About Us
              </Link>
              <Link className="block transition hover:text-[#E2C275]" to="/contact">
                Contact Us
              </Link>
              <Link className="block transition hover:text-[#E2C275]" to="/privacy">
                Privacy Policy
              </Link>
              <Link className="block transition hover:text-[#E2C275]" to="/terms">
                Terms &amp; Conditions
              </Link>
              {s.quoteFormMode === 'google' &&
                s.googleFormUrl &&
                /^https:\/\/docs\.google\.com\/forms/i.test(s.googleFormUrl) && (
                  <a
                    className="block text-[#E2C275] hover:underline"
                    href={s.googleFormUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {s.googleFormTitle || 'Wedding Planning Form'}
                  </a>
                )}
            </div>
          </div>

          <div className="text-sm text-cream/85">
            <p className="mb-3 font-playfair text-lg text-[#E2C275]">Contact</p>
            <div className="space-y-2.5">
              {s.phone && (
                <a
                  href={`tel:${String(s.phone).replace(/\s+/g, '')}`}
                  className="flex items-center gap-2 transition hover:text-[#E2C275]"
                >
                  <Phone size={15} className="shrink-0 text-goldLight" />
                  <span>{s.phone}</span>
                </a>
              )}
              {s.email && (
                <a href={`mailto:${s.email}`} className="flex items-center gap-2 transition hover:text-[#E2C275]">
                  <Mail size={15} className="shrink-0 text-goldLight" />
                  <span className="break-all">{s.email}</span>
                </a>
              )}
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-[#E2C275] transition hover:underline"
                >
                  <MessageCircle size={15} className="shrink-0" />
                  <span>Chat on WhatsApp</span>
                </a>
              )}
            </div>

            {socialItems.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2.5">
                {socialItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <a
                      key={item.key}
                      href={item.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={item.label}
                      title={item.label}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-gold/40 bg-maroon/60 text-[#E2C275] transition hover:border-goldLight hover:bg-gradient-to-r hover:from-[#C9A24B] hover:to-[#E2C275] hover:text-wine"
                    >
                      <Icon size={16} />
                    </a>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <p className="border-t border-cream/10 py-4 text-center text-xs text-cream/65">
          © {new Date().getFullYear()} Palace Vows. Crafted for Rajasthan weddings.
        </p>
      </div>
    </footer>
  );
}
