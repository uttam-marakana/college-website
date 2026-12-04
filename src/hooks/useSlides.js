import { useEffect, useState } from 'react';
import { site } from '../config/site';
import { fetchSlides } from '../services/content';

// Homepage slides from the admin. The built-in slides in src/config/site.js are shown until
// at least one slide is published, and while pre-rendering.
export default function useSlides() {
  const [slides, setSlides] = useState(site.heroSlides);

  useEffect(() => {
    let active = true;
    fetchSlides()
      .then((items) => {
        if (!active || !items.length) return;
        setSlides(items.map((s) => ({
          eyebrow: s.eyebrow ?? '',
          title: s.title,
          text: s.text,
          image: s.image,
          alt: s.imageAlt ?? '',
        })));
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  return slides;
}
