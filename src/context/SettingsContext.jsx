import { createContext, useContext, useState, useEffect } from 'react';
import apiClient from '../api/client';

const SettingsContext = createContext(null);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState({ siteName: 'SmartCart', primaryColor: '#2563eb', logoUrl: '' });
  const [loading, setLoading] = useState(true);

  const loadSettings = async () => {
    try {
      const res = await apiClient.get('/settings');
      setSettings(res.data.settings);
      document.documentElement.style.setProperty('--color-primary', res.data.settings.primaryColor);
    } catch {
      // fall back to defaults silently — branding shouldn't block the app from loading
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  return (
    <SettingsContext.Provider value={{ settings, loading, refreshSettings: loadSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}