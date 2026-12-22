import { Link, useLocation } from 'react-router-dom';
import { GitCompare, MessageCircle, Phone, Sparkles, X } from 'lucide-react';
import { useCompare } from '../context/CompareContext';
import { useCustomer } from '../context/CustomerContext';
import { useSettings } from '../context/SettingsContext';

export default function FloatingActions() {
  const s = useSettings() || {};
  const { openJourney } = useCustomer();
  const { ids: compareIds, clear: clearCompare } = useCompare();
  const { pathname } = useLocation();

  const waDigits = String(s.whatsapp || '919876543210').replace(/\D/g, '') || '919876543210';
  const waHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(
    'Hello Palace Vows, I would like help finding a wedding venue in Rajasthan.'
  )}`;
  const telHref = `tel:${String(s.phone || '+911410000000').replace(/\s+/g, '')}`;

  const showCompareBar = compareIds.length > 0 && pathname !== '/compare';

  return (
    <div className="print:hidden">
      {showCompareBar && (
        <div className="fixed bottom-20 left-4 z-40 flex items-center gap-2 rounded-full border border-gold/50 bg-wine/95 px-4 py-2.5 text-xs font-medium text-cream shadow-xl backdrop-blur md:bottom-6 md:left-6">
          <GitCompare size={15} className="shrink-0 text-gold" />
          <span className="whitespace-nowrap">
            {compareIds.length}/3 in Compare
          </span>
          <Link
            to="/compare"
            className="rounded-full bg-gold px-3 py-1 font-semibold text-wine transition hover:bg-cream"
          >
            Compare
          </Link>
          <button
            type="button"
            onClick={clearCompare}
            aria-label="Clear compare shortlist"
            className="rounded-full p-1 text-cream/80 transition hover:bg-maroon hover:text-gold"
          >
            <X size={14} />
          </button>
        </div>
      )}

      <a
        href={waHref}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat with us on WhatsApp"
        className="fixed bottom-20 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-semibold text-white shadow-xl transition duration-300 hover:-translate-y-0.5 hover:bg-[#1ebe5d] md:bottom-6 md:right-6"
      >
        <MessageCircle size={18} className="shrink-0" />
        <span className="hidden sm:inline">Chat with us</span>
      </a>

      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-2 border-t border-gold/30 bg-wine/95 px-3 py-2.5 backdrop-blur md:hidden">
        <a
          href={telHref}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-gold/70 py-2.5 text-xs font-semibold text-cream transition hover:bg-maroon"
        >
          <Phone size={14} /> Call
        </a>
        <button
          type="button"
          onClick={() => openJourney()}
          className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-gold py-2.5 text-xs font-semibold text-wine shadow-sm transition hover:bg-cream"
        >
          <Sparkles size={14} /> Wedding Journey
        </button>
      </div>
    </div>
  );
}
