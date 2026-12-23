// SEO for every public page: titles, descriptions and structured data (schema.org JSON-LD).
// Used in the browser (lib/seo.js updates <head> on navigation) and at build time
// (scripts/prerender.mjs writes a static HTML file per page, plus sitemap.xml and robots.txt).
// Plain data only — no JSX or browser APIs — so Node can import it.
import { SERVICE_DETAILS } from './services.js';

// Final public address of the site, without a trailing slash. Change it here if the domain differs.
export const SITE_URL = 'https://www.yandslegal.com';
export const SITE_NAME = 'Y&S Legal';
export const OG_IMAGE = '/img/og-image.png';

const DEFAULT_DESC = 'Y&S Legal is an Indian law firm of advocates and patent & trademark attorneys. We help US and international companies register trademarks, file patents and set up companies in India.';

export const PAGE_SEO = {
  '/': {
    title: 'Y&S Legal | Indian Trademark, Patent & Company Law Firm for US & Global Clients',
    description: DEFAULT_DESC,
    h1: 'Legal help for ideas, brands and businesses in India',
  },
  '/international-clients': {
    title: 'Indian IP & Corporate Lawyers for US Companies | Y&S Legal',
    description: 'Protect your brand and inventions in India and set up your Indian business with an India-based law firm that works with US clients by email and video call.',
    h1: 'Indian legal counsel for US and international businesses',
  },
  '/practice-areas': {
    title: 'Practice Areas: IP, Corporate & Litigation in India | Y&S Legal',
    description: 'Trademark, patent, design and copyright registration, company incorporation, certifications, commercial contracts and litigation in India.',
    h1: 'Practice areas',
  },
  '/about': {
    title: 'About Y&S Legal | Advocates & IP Attorneys, Delhi NCR, India',
    description: 'Meet Y&S Legal — advocates and patent & trademark attorneys in Delhi NCR with 15+ years of experience, 1000+ patents filed and 500+ clients.',
    h1: 'About Y&S Legal',
  },
  '/publications': {
    title: 'Insights on Indian IP & Corporate Law | Y&S Legal',
    description: 'Articles, newsletters and news on trademarks, patents, company law and disputes in India, written by our lawyers.',
    h1: 'Insights & publications',
  },
  '/contact': {
    title: 'Contact an Indian IP & Corporate Lawyer | Y&S Legal',
    description: 'Send a query or book a free 15-minute call with an advocate. We reply within one working day, by email, phone or WhatsApp.',
    h1: 'Contact Y&S Legal',
  },
  '/careers': {
    title: 'Careers at Y&S Legal | Law Jobs & Internships, Delhi NCR',
    description: 'Openings for advocates, IP attorneys, law interns and support staff at Y&S Legal, Delhi NCR.',
    h1: 'Careers',
  },
  '/legal/privacy': { title: 'Privacy Policy | Y&S Legal', description: 'How Y&S Legal handles personal data under India’s DPDP Act, 2023.', h1: 'Privacy policy' },
  '/legal/cookies': { title: 'Cookie Policy | Y&S Legal', description: 'How this website uses cookies and how to change your choices.', h1: 'Cookie policy' },
  '/legal/terms': { title: 'Terms of Use | Y&S Legal', description: 'Terms for using the Y&S Legal website.', h1: 'Terms of use' },
  '/legal/disclaimer': { title: 'Disclaimer | Y&S Legal', description: 'Bar Council of India disclaimer for the Y&S Legal website.', h1: 'Disclaimer' },
  '/legal/rights': { title: 'Your Data Rights | Y&S Legal', description: 'How to access, correct or delete your personal data held by Y&S Legal.', h1: 'Your data rights' },
  '/assistant': { title: 'Ask Our Legal Assistant | Y&S Legal', description: 'Describe your legal problem in plain words and get pointed to the right Y&S Legal service and lawyer.', h1: 'Legal assistant', noindex: true },
};

// Search-friendly titles for the service pages (keyword first, brand last).
const SERVICE_TITLES = {
  'trademark-registration': 'Trademark Registration in India for US & Foreign Companies',
  patent: 'Patent Filing in India & PCT National Phase Entry',
  'copyright-registration': 'Copyright Registration in India',
  'design-registration': 'Industrial Design Registration in India',
  'company-registration': 'Company Incorporation in India for Foreign Businesses',
  certifications: 'ISO, FSSAI & MSME Certification in India',
  contracts: 'Commercial Contract Drafting & Review in India',
  disputes: 'Litigation & Dispute Resolution Lawyers in India',
};

export function serviceSeo(slug) {
  const s = SERVICE_DETAILS[slug];
  if (!s) return null;
  return {
    title: `${SERVICE_TITLES[slug] || s.title} | Y&S Legal`,
    description: s.lead,
    h1: s.title,
  };
}

export function seoFor(path) {
  const clean = path.replace(/\/+$/, '') || '/';
  if (PAGE_SEO[clean]) return PAGE_SEO[clean];
  const m = clean.match(/^\/practice-areas\/([^/]+)$/);
  if (m) return serviceSeo(m[1]);
  return null;
}

// Bodies still holding "[... to be ...]" placeholder text are kept out of search results.
export const isPlaceholder = (html = '') => /\[[^\]]*\bto be\b[^\]]*\]/i.test(html);

export const abs = (p) => (/^https?:/.test(p) ? p : `${SITE_URL}${p}`);

/* ---------- Structured data ---------- */

export function orgSchema(settings = {}) {
  return {
    '@context': 'https://schema.org',
    '@type': 'LegalService',
    '@id': `${SITE_URL}/#firm`,
    name: SITE_NAME,
    url: SITE_URL,
    logo: abs('/favicon.svg'),
    image: abs(OG_IMAGE),
    description: DEFAULT_DESC,
    telephone: settings.phone || '+91 11 4513 2135',
    email: settings.email || 'info@yandslegal.com',
    address: {
      '@type': 'PostalAddress',
      streetAddress: '603, Tower C6, Prateek Grand City, Siddharth Vihar',
      addressLocality: 'Ghaziabad',
      addressRegion: 'Uttar Pradesh',
      postalCode: '201009',
      addressCountry: 'IN',
    },
    areaServed: [{ '@type': 'Country', name: 'United States' }, { '@type': 'Country', name: 'India' }, { '@type': 'Place', name: 'Worldwide' }],
    availableLanguage: ['English', 'Hindi'],
    knowsAbout: ['Trademark registration in India', 'Patent filing in India', 'PCT national phase India', 'Copyright registration', 'Industrial design registration',
      'Company incorporation in India', 'Commercial contracts', 'Litigation in India'],
    sameAs: ['https://www.facebook.com/profile.php?id=61555399986590', 'https://twitter.com/yandslegal', 'https://www.linkedin.com/company/y-s-legal/'],
  };
}

export function breadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(path) })),
  };
}

export function faqSchema(faq) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  };
}

export function serviceSchema(slug) {
  const s = SERVICE_DETAILS[slug];
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: SERVICE_TITLES[slug] || s.title,
    description: s.lead,
    serviceType: s.service,
    provider: { '@id': `${SITE_URL}/#firm` },
    areaServed: [{ '@type': 'Country', name: 'India' }, { '@type': 'Country', name: 'United States' }],
    url: abs(`/practice-areas/${slug}`),
  };
}

export function articleSchema(p) {
  return {
    '@context': 'https://schema.org',
    '@type': p.type === 'News' ? 'NewsArticle' : 'Article',
    headline: p.title,
    description: p.summary || '',
    datePublished: p.date || undefined,
    author: p.author ? { '@type': 'Person', name: p.author } : { '@type': 'Organization', name: SITE_NAME },
    publisher: { '@id': `${SITE_URL}/#firm` },
    mainEntityOfPage: abs(`/publications/${p.id}`),
  };
}
