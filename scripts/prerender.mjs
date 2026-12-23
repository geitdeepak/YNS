// Runs after `vite build`. For every public page it writes dist/<path>/index.html with the page's own
// <title>, description, canonical URL, Open Graph tags, JSON-LD and a plain-HTML summary inside #root
// (React replaces it on load). Crawlers and link previews that don't run JavaScript still get the
// right content. Also writes sitemap.xml and robots.txt.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { OG_IMAGE, PAGE_SEO, isPlaceholder, SITE_URL, abs, articleSchema, breadcrumbSchema, faqSchema, orgSchema, serviceSchema, serviceSeo } from '../src/data/seo.js';
import { SERVICE_DETAILS } from '../src/data/services.js';
import { ABOUT_FAQ, CONTACT_FAQ, HOME_FAQ, INTL_FAQ, INTL_SERVICES, PRACTICE_AREAS } from '../src/data/content.js';
import { SEED } from '../src/data/seed.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const template = readFileSync(join(dist, 'index.html'), 'utf8');
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ld = (d, page = true) => `<script type="application/ld+json"${page ? ' data-seo="page"' : ''}>${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`;

const NAV = [['/', 'Home'], ['/international-clients', 'For US & international clients'], ['/practice-areas', 'Practice areas'],
  ...Object.entries(SERVICE_DETAILS).map(([slug, s]) => [`/practice-areas/${slug}`, s.title]),
  ['/about', 'About'], ['/publications', 'Publications'], ['/careers', 'Careers'], ['/contact', 'Contact']];

const pages = [];
const add = (path, seo, { jsonLd = [], body = '', type = 'website', image = OG_IMAGE, priority = 0.6 } = {}) => pages.push({ path, seo, jsonLd, body, type, image, priority });
const crumbs = (...items) => breadcrumbSchema([['Home', '/'], ...items]);
const faqHtml = (faq) => `<h2>Frequently asked questions</h2>${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}`;

add('/', PAGE_SEO['/'], {
  priority: 1,
  jsonLd: [faqSchema(HOME_FAQ)],
  body: `<h2>Practice areas</h2><ul>${PRACTICE_AREAS.map((a) => `<li><b>${esc(a.title)}</b> — ${esc(a.intro)}</li>`).join('')}</ul>${faqHtml(HOME_FAQ)}`,
});
add('/international-clients', PAGE_SEO['/international-clients'], {
  priority: 0.95,
  jsonLd: [faqSchema(INTL_FAQ), crumbs(['International clients', '/international-clients'])],
  body: `<ul>${INTL_SERVICES.map((s) => `<li><a href="${s.to}">${esc(s.t)}</a> — ${esc(s.d)}</li>`).join('')}</ul>${faqHtml(INTL_FAQ)}`,
});
add('/practice-areas', PAGE_SEO['/practice-areas'], {
  priority: 0.9,
  jsonLd: [crumbs(['Practice areas', '/practice-areas'])],
  body: PRACTICE_AREAS.map((a) => `<h2>${esc(a.title)}</h2><p>${esc(a.intro)}</p><ul>${a.services.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>`).join(''),
});
for (const [slug, s] of Object.entries(SERVICE_DETAILS)) {
  add(`/practice-areas/${slug}`, serviceSeo(slug), {
    priority: 0.9,
    jsonLd: [serviceSchema(slug), faqSchema(s.faq), crumbs(['Practice areas', '/practice-areas'], [s.short, `/practice-areas/${slug}`])],
    body: `<h2>${esc(s.whyTitle)}</h2><p>${esc(s.whyText)}</p><h2>${esc(s.stepsTitle || 'How it works')}</h2><ol>${(s.steps || []).map((st) => `<li>${esc(Array.isArray(st) ? st.join(' — ') : st)}</li>`).join('')}</ol>${faqHtml(s.faq)}`,
  });
}
add('/about', PAGE_SEO['/about'], { priority: 0.7, jsonLd: [faqSchema(ABOUT_FAQ), crumbs(['About', '/about'])], body: faqHtml(ABOUT_FAQ) });
add('/contact', PAGE_SEO['/contact'], { priority: 0.8, jsonLd: [faqSchema(CONTACT_FAQ), crumbs(['Contact', '/contact'])], body: faqHtml(CONTACT_FAQ) });
for (const path of ['/publications', '/careers', '/legal/privacy', '/legal/cookies', '/legal/terms', '/legal/disclaimer', '/legal/rights', '/assistant']) {
  const seo = PAGE_SEO[path];
  add(path, seo, { priority: path.startsWith('/legal') ? 0.3 : 0.7, jsonLd: [crumbs([seo.h1, path])] });
}
for (const p of SEED.publications.filter((x) => x.status === 'Published')) {
  add(`/publications/${p.id}`, { title: `${p.seoTitle || p.title} | Y&S Legal`, description: p.seoDescription || p.summary, h1: p.title, noindex: isPlaceholder(p.body) }, {
    type: 'article', image: p.cover || OG_IMAGE, priority: 0.6,
    jsonLd: [articleSchema(p), crumbs(['Publications', '/publications'], [p.title, `/publications/${p.id}`])],
    body: p.body || '',
  });
}

function render({ path, seo, jsonLd, body, type, image }) {
  const url = abs(path === '/' ? '/' : path);
  const head = [
    `<title>${esc(seo.title)}</title>`,
    `<meta name="description" content="${esc(seo.description)}" />`,
    `<meta name="robots" content="${seo.noindex ? 'noindex, follow' : 'index, follow'}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="${type}" />`,
    `<meta property="og:site_name" content="Y&amp;S Legal" />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:title" content="${esc(seo.title)}" />`,
    `<meta property="og:description" content="${esc(seo.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${abs(image)}" />`,
    `<meta name="twitter:title" content="${esc(seo.title)}" />`,
    `<meta name="twitter:description" content="${esc(seo.description)}" />`,
    ld(orgSchema(), false),
    ...jsonLd.map((d) => ld(d)),
  ].join('\n    ');
  const nav = `<nav><ul>${NAV.map(([h, l]) => `<li><a href="${h}">${esc(l)}</a></li>`).join('')}</ul></nav>`;
  const fallback = `<main><h1>${esc(seo.h1 || seo.title)}</h1><p>${esc(seo.description)}</p>${body}</main>${nav}`;
  return template
    .replace(/<!-- seo:start -->[\s\S]*?<!-- seo:end -->/, `<!-- seo:start -->\n    ${head}\n    <!-- seo:end -->`)
    .replace('<div id="root"></div>', `<div id="root">${fallback}</div>`);
}

if (!template.includes('<!-- seo:start -->')) throw new Error('index.html is missing the <!-- seo:start --> / <!-- seo:end --> markers');
for (const page of pages) {
  const file = page.path === '/' ? join(dist, 'index.html') : join(dist, page.path.slice(1), 'index.html');
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, render(page));
}

const today = new Date().toISOString().slice(0, 10);
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.filter((p) => !p.seo.noindex).map((p) => `  <url><loc>${abs(p.path)}</loc><lastmod>${today}</lastmod><priority>${p.priority.toFixed(1)}</priority></url>`).join('\n')}
</urlset>
`;
writeFileSync(join(dist, 'sitemap.xml'), sitemap);
writeFileSync(join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);
console.log(`prerender: ${pages.length} pages, sitemap.xml and robots.txt written for ${SITE_URL}`);
