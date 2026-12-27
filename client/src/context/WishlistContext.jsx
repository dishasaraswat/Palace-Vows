import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';

const VENUE_KEY = 'pv_wishlist_venues';
const LEGACY_VENDOR_KEY = 'pv_wishlist_vendors';
const WishlistContext = createContext(null);

function readIds(key) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string' && x) : [];
  } catch {
    return [];
  }
}

function writeIds(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {
    /* ignore storage quota / privacy errors */
  }
}

export function WishlistProvider({ children }) {
  const [venueIds, setVenueIds] = useState(() => readIds(VENUE_KEY));

  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_VENDOR_KEY);
    } catch {
      /* ignore storage errors */
    }
  }, []);

  useEffect(() => {
    writeIds(VENUE_KEY, venueIds);
  }, [venueIds]);

  const hasVenue = useCallback((id) => venueIds.includes(id), [venueIds]);
  const count = venueIds.length;

  const toggleVenue = useCallback((id) => {
    if (!id) return;
    setVenueIds((prev) => {
      if (prev.includes(id)) {
        toast.success('Removed from wishlist');
        return prev.filter((x) => x !== id);
      }
      toast.success('Saved to wishlist');
      return [...prev, id];
    });
  }, []);

  const pruneMissing = useCallback((kindOrValidIds, maybeValidIds) => {
    const list = Array.isArray(kindOrValidIds) ? kindOrValidIds : maybeValidIds;
    if (!Array.isArray(list)) return;
    const valid = new Set(list);
    setVenueIds((prev) => {
      const next = prev.filter((id) => valid.has(id));
      return next.length === prev.length ? prev : next;
    });
  }, []);

  const value = useMemo(
    () => ({
      venueIds,
      count,
      hasVenue,
      toggleVenue,
      pruneMissing,
    }),
    [venueIds, count, hasVenue, toggleVenue, pruneMissing]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  return useContext(WishlistContext);
}
