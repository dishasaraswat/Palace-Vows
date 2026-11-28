import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState({
    phone: '',
    email: '',
    address: '',
    whatsapp: '',
    socials: {},
    mapEmbed: '',
  });

  useEffect(() => {
    api
      .get('/settings')
      .then((res) => setSettings(res.data))
      .catch(() => {});
  }, []);

  return <SettingsContext.Provider value={settings}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  return useContext(SettingsContext);
}
