import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const PROFILE_KEY = 'pv_customer_profile';
const CustomerContext = createContext(null);

function readStoredProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || !String(parsed.name || '').trim()) {
      return null;
    }
    return {
      name: String(parsed.name || '').trim(),
      phone: String(parsed.phone || '').trim(),
      email: String(parsed.email || '').trim(),
    };
  } catch {
    return null;
  }
}

export function getInitials(name) {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'PV';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function CustomerProvider({ children }) {
  const [profile, setProfile] = useState(readStoredProfile);
  const [journeyOpen, setJourneyOpen] = useState(false);
  const [journeyPrefill, setJourneyPrefill] = useState(null);
  const [profileEditOpen, setProfileEditOpen] = useState(false);

  const saveProfile = useCallback((next) => {
    const clean = {
      name: String(next?.name || '').trim(),
      phone: String(next?.phone || '').trim(),
      email: String(next?.email || '').trim(),
    };
    if (!clean.name) return;
    try {
      localStorage.setItem(PROFILE_KEY, JSON.stringify(clean));
    } catch {
      /* ignore quota / storage errors */
    }
    setProfile(clean);
  }, []);

  const clearProfile = useCallback(() => {
    try {
      localStorage.removeItem(PROFILE_KEY);
    } catch {
      /* ignore */
    }
    setProfile(null);
  }, []);

  const openJourney = useCallback((prefill = null) => {
    setJourneyPrefill(prefill);
    setJourneyOpen(true);
  }, []);

  const closeJourney = useCallback(() => {
    setJourneyOpen(false);
    setJourneyPrefill(null);
  }, []);

  const openProfileEdit = useCallback(() => setProfileEditOpen(true), []);
  const closeProfileEdit = useCallback(() => setProfileEditOpen(false), []);

  const value = useMemo(
    () => ({
      profile,
      saveProfile,
      clearProfile,
      journeyOpen,
      journeyPrefill,
      openJourney,
      closeJourney,
      profileEditOpen,
      openProfileEdit,
      closeProfileEdit,
    }),
    [profile, saveProfile, clearProfile, journeyOpen, journeyPrefill, openJourney, closeJourney, profileEditOpen, openProfileEdit, closeProfileEdit]
  );

  return <CustomerContext.Provider value={value}>{children}</CustomerContext.Provider>;
}

export function useCustomer() {
  return useContext(CustomerContext);
}
