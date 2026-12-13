import { createContext, useContext, useEffect, useState } from "react";
import { defaultSettings, mergeSettings } from "../../config/settings";
import { fetchSettings, fetchDocument } from "../../services/content";
import { TEXT_VALUES } from "../../config/uiText";
import { mergeDefaults } from "../../config/mergeDefaults";

// Provides institutional details to the whole site. Starts with the built-in values,
// then replaces them with the saved Site settings once they load.
const SettingsContext = createContext(defaultSettings());
const TextsContext = createContext(TEXT_VALUES);

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(defaultSettings);
  const [texts, setTexts] = useState(TEXT_VALUES);

  useEffect(() => {
    let active = true;
    fetchSettings().then((stored) => {
      if (active && stored) setSettings(mergeSettings(stored));
    });
    fetchDocument("siteText", "main").then((stored) => {
      if (active && stored) setTexts(mergeDefaults(stored, TEXT_VALUES));
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <SettingsContext.Provider value={settings}>
      <TextsContext.Provider value={texts}>{children}</TextsContext.Provider>
    </SettingsContext.Provider>
  );
}

export const useSettings = () => useContext(SettingsContext);

// Returns t(key) for the site text. Unknown keys show the key, so a missing entry is easy to spot.
export function useText() {
  const texts = useContext(TextsContext);
  return (key) => texts[key] ?? key;
}
