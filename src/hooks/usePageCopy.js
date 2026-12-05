import { useEffect, useState } from 'react';
import { PAGE_DEFAULTS } from '../config/pageText';
import { mergeDefaults } from '../config/mergeDefaults';
import { fetchPageText } from '../services/content';

// Page text for a page key. Starts with the built-in text (so pages render at once and when pre-rendered),
// then uses anything saved in the admin.
export default function usePageCopy(key) {
  const defaults = PAGE_DEFAULTS[key];
  const [copy, setCopy] = useState(defaults);

  useEffect(() => {
    let active = true;
    fetchPageText(key).then((stored) => {
      if (active && stored) setCopy(mergeDefaults(stored, defaults));
    });
    return () => { active = false; };
  }, [key]);

  return copy;
}
