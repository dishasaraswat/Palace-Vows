import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';

const VENUE_KEY = 'pv_wishlist_venues';
const VENDOR_KEY = 'pv_wishlist_vendors';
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
  const [vendorIds, setVendorIds] = useState(() => readIds(VENDOR_KEY));

  useEffect(() => {
    writeIds(VENUE_KEY, venueIds);
  }, [venueIds]);

  useEffect(() => {
    writeIds(VENDOR_KEY, vendorIds);
  }, [vendorIds]);

  const hasVenue = useCallback((id) => venueIds.includes(id), [venueIds]);
  const hasVendor = useCallback((id) => vendorIds.includes(id), [vendorIds]);
  const count = venueIds.length + vendorIds.length;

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

  const toggleVendor = useCallback((id) => {
    if (!id) return;
    setVendorIds((prev) => {
      if (prev.includes(id)) {
        toast.success('Removed from wishlist');
        return prev.filter((x) => x !== id);
      }
      toast.success('Saved to wishlist');
      return [...prev, id];
    });
  }, []);

  const pruneMissing = useCallback((kind, validIds) => {
    const valid = new Set(validIds);
    if (kind === 'venue') {
      setVenueIds((prev) => {
        const next = prev.filter((id) => valid.has(id));
        return next.length === prev.length ? prev : next;
      });
    } else if (kind === 'vendor') {
      setVendorIds((prev) => {
        const next = prev.filter((id) => valid.has(id));
        return next.length === prev.length ? prev : next;
      });
    }
  }, []);

  const value = useMemo(
    () => ({
      venueIds,
      vendorIds,
      count,
      hasVenue,
      hasVendor,
      toggleVenue,
      toggleVendor,
      pruneMissing,
    }),
    [venueIds, vendorIds, count, hasVenue, hasVendor, toggleVenue, toggleVendor, pruneMissing]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  return useContext(WishlistContext);
}
