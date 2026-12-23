import { useEffect } from 'react';
import { OG_IMAGE, SITE_NAME, abs } from '../data/seo';

function setMeta(attr, key, value) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!value) { el?.remove(); return; }
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.setAttribute('content', value);
}

function setCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) { el = document.createElement('link'); el.rel = 'canonical'; document.head.appendChild(el); }
  el.href = href;
}

function setPageJsonLd(data) {
  document.head.querySelectorAll('script[data-seo="page"]').forEach((s) => s.remove());
  [].concat(data || []).filter(Boolean).forEach((d) => {
    const s = document.createElement('script');
    s.type = 'application/ld+json';
    s.dataset.seo = 'page';
    s.textContent = JSON.stringify(d);
    document.head.appendChild(s);
  });
}

/**
 * Keeps <title>, description, canonical, Open Graph and page JSON-LD in step with the current page.
 * The build also writes these tags into a static HTML file per page (scripts/prerender.mjs),
 * so crawlers that don't run JavaScript still see them.
 */
export function useSeo({ title, description, path, image = OG_IMAGE, jsonLd, noindex = false, type = 'website' }) {
  const ld = JSON.stringify(jsonLd || null);
  useEffect(() => {
    if (!title) return;
    document.title = title;
    setMeta('name', 'description', description);
    setMeta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow');
    const url = abs(path);
    setCanonical(url);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:type', type);
    setMeta('property', 'og:image', abs(image));
    setMeta('property', 'og:site_name', SITE_NAME);
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setPageJsonLd(JSON.parse(ld));
  }, [title, description, path, image, ld, noindex, type]);
}
