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
    googleFormUrl: '',
    googleFormTitle: '',
  });

  useEffect(() => {
    const load = () => {
      api
        .get('/settings')
        .then((res) => setSettings(res.data))
        .catch(() => {});
    };
    load();
    window.addEventListener('ce-settings-updated', load);
    return () => window.removeEventListener('ce-settings-updated', load);
  }, []);

  return <SettingsContext.Provider value={settings}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  return useContext(SettingsContext);
}
