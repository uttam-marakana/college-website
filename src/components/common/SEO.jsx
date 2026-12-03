import { useEffect } from 'react';
import { site } from '../../config/site';

const SITE_URL = (import.meta.env.VITE_SITE_URL || '').replace(/\/$/, '');
// Set VITE_NOINDEX=true for preview deployments so search engines skip them.
const NOINDEX_ALL = import.meta.env.VITE_NOINDEX === 'true';

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

// Sets document metadata for the current page. Renders nothing.
// Pass no title to leave the metadata alone (used when a child page manages its own).
export default function SEO({ title, description, path = '/', image, noindex = false, jsonLd }) {
  const ld = jsonLd ? JSON.stringify(jsonLd) : null;

  useEffect(() => {
    if (!title) return;
    const fullTitle = title === site.name ? title : `${title} | ${site.name}`;
    const desc = description || site.tagline;
    const url = SITE_URL ? `${SITE_URL}${path}` : null;

    document.title = fullTitle;
    setMeta('name', 'description', desc);
    setMeta('name', 'robots', noindex || NOINDEX_ALL ? 'noindex, nofollow' : 'index, follow');
    setMeta('property', 'og:title', fullTitle);
    setMeta('property', 'og:description', desc);
    setMeta('property', 'og:type', 'website');
    setMeta('property', 'og:site_name', site.name);
    setMeta('name', 'twitter:card', image ? 'summary_large_image' : 'summary');
    if (url) setMeta('property', 'og:url', url);
    if (image) setMeta('property', 'og:image', image);

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (url && !noindex) {
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
      }
      canonical.href = url;
    } else if (canonical) {
      canonical.remove();
    }

    let script = document.getElementById('jsonld');
    if (ld) {
      if (!script) {
        script = document.createElement('script');
        script.type = 'application/ld+json';
        script.id = 'jsonld';
        document.head.appendChild(script);
      }
      script.textContent = ld;
    } else if (script) {
      script.remove();
    }
  }, [title, description, path, image, noindex, ld]);

  return null;
}
