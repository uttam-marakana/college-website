import { useEffect } from "react";
import { site } from "../../config/site";

const RAW_SITE_URL = (import.meta.env.VITE_SITE_URL || site.url || "").replace(
  /\/+$/,
  "",
);
const NOINDEX_ALL = import.meta.env.VITE_NOINDEX === "true";
const DEFAULT_IMAGE = RAW_SITE_URL ? `${RAW_SITE_URL}/logo.png` : "/logo.png";

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function normalizePath(path = "/") {
  if (!path) return "/";
  const withSlash = path.startsWith("/") ? path : `/${path}`;
  return withSlash.replace(/\/+$/, "") || "/";
}

export default function SEO({
  title,
  description,
  path = "/",
  image,
  noindex = false,
  jsonLd,
}) {
  const ld = jsonLd ? JSON.stringify(jsonLd) : null;

  useEffect(() => {
    if (!title || typeof document === "undefined") return;

    const fullTitle = title === site.name ? title : `${title} | ${site.name}`;
    const desc = description || site.tagline || site.description;
    const cleanPath = normalizePath(path);
    const url = RAW_SITE_URL
      ? `${RAW_SITE_URL}${cleanPath === "/" ? "" : cleanPath}`
      : null;
    const shareImage = image || DEFAULT_IMAGE;

    document.title = fullTitle;
    setMeta("name", "description", desc);
    setMeta(
      "name",
      "robots",
      noindex || NOINDEX_ALL ? "noindex, nofollow" : "index, follow",
    );
    setMeta("property", "og:title", fullTitle);
    setMeta("property", "og:description", desc);
    setMeta("property", "og:type", "website");
    setMeta("property", "og:site_name", site.name);
    setMeta(
      "name",
      "twitter:card",
      shareImage ? "summary_large_image" : "summary",
    );

    if (url) {
      setMeta("property", "og:url", url);
    }
    if (shareImage) {
      setMeta("property", "og:image", shareImage);
    }

    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (url && !noindex && !NOINDEX_ALL) {
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.rel = "canonical";
        document.head.appendChild(canonical);
      }
      canonical.href = url;
    } else if (canonical) {
      canonical.remove();
    }

    let script = document.getElementById("jsonld");
    if (ld) {
      if (!script) {
        script = document.createElement("script");
        script.type = "application/ld+json";
        script.id = "jsonld";
        document.head.appendChild(script);
      }
      script.textContent = ld;
    } else if (script) {
      script.remove();
    }
  }, [title, description, path, image, noindex, ld]);

  return null;
}
