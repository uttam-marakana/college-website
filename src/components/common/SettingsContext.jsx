import { createContext, useContext, useEffect, useState } from 'react';
import { defaultSettings, mergeSettings } from '../../config/settings';
import { fetchSettings } from '../../services/content';

// Provides institutional details to the whole site. Starts with the built-in values,
// then replaces them with the saved Site settings once they load.
const SettingsContext = createContext(defaultSettings());

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(defaultSettings);

  useEffect(() => {
    let active = true;
    fetchSettings().then((stored) => { if (active && stored) setSettings(mergeSettings(stored)); });
    return () => { active = false; };
  }, []);

  return <SettingsContext.Provider value={settings}>{children}</SettingsContext.Provider>;
}

export const useSettings = () => useContext(SettingsContext);
