import { useEffect, useState } from 'react';
import { fetchDocument } from '../services/content';
import { mergeDefaults } from '../config/mergeDefaults';

// A saved document merged over built-in defaults. Renders the defaults first, then the saved values.
export default function useSavedDocument(collection, id, defaults) {
  const [value, setValue] = useState(defaults);

  useEffect(() => {
    let active = true;
    fetchDocument(collection, id).then((stored) => {
      if (active && stored) setValue(mergeDefaults(stored, defaults));
    });
    return () => { active = false; };
    // Defaults are fixed per document; only the document identity should re-run the load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collection, id]);

  return value;
}
