import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from './AuthContext';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [venues, setVenues] = useState([]);
  const [vendors, setVendors] = useState([]);

  const load = async () => {
    if (!user) {
      setVenues([]);
      setVendors([]);
      return;
    }
    try {
      const { data } = await api.get('/wishlist');
      setVenues(data.venues || []);
      setVendors(data.vendors || []);
    } catch {
      /* ignore */
    }
  };

  useEffect(() => {
    load();
  }, [user?.id]);

  const hasVenue = (id) => venues.some((v) => (v._id || v) === id);
  const hasVendor = (id) => vendors.some((v) => (v._id || v) === id);
  const count = venues.length + vendors.length;

  const toggleVenue = async (id) => {
    try {
      const { data } = await api.post('/wishlist/venue', { venueId: id });
      setVenues(data.venues || []);
      setVendors(data.vendors || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update wishlist');
    }
  };

  const toggleVendor = async (id) => {
    try {
      const { data } = await api.post('/wishlist/vendor', { vendorId: id });
      setVenues(data.venues || []);
      setVendors(data.vendors || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update wishlist');
    }
  };

  const value = useMemo(
    () => ({ venues, vendors, count, hasVenue, hasVendor, toggleVenue, toggleVendor, reload: load }),
    [venues, vendors]
  );

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  return useContext(WishlistContext);
}
