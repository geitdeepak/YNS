import { useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import Footer from './Footer';
import { TopBar } from './Header';
import { CookieBanner, CookieModal, DisclaimerModal, EnquiryPopup, FloatingActions, Toast } from './Overlays';
import { useUI } from '../../state/UIContext';
import { ABOUT_FAQ, CONTACT_FAQ, HOME_FAQ, INTL_FAQ } from '../../data/content';
import { SERVICE_DETAILS } from '../../data/services';
import { breadcrumbSchema, faqSchema, seoFor, serviceSchema } from '../../data/seo';
import { useSeo } from '../../lib/seo';
import { trackPage } from '../../lib/analytics';

/* Title, description, canonical and structured data for every route listed in data/seo.js.
   Pages with their own data (blog detail, 404) call useSeo themselves. */
function RouteSeo() {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, '') || '/';
  const seo = seoFor(path);
  const slug = path.match(/^\/practice-areas\/([^/]+)$/)?.[1];
  let jsonLd = null;
  if (path === '/') jsonLd = faqSchema(HOME_FAQ);
  else if (path === '/about') jsonLd = [faqSchema(ABOUT_FAQ), breadcrumbSchema([['Home', '/'], ['About', path]])];
  else if (path === '/contact') jsonLd = [faqSchema(CONTACT_FAQ), breadcrumbSchema([['Home', '/'], ['Contact', path]])];
  else if (path === '/international-clients') jsonLd = [faqSchema(INTL_FAQ), breadcrumbSchema([['Home', '/'], ['International clients', path]])];
  else if (slug && SERVICE_DETAILS[slug]) {
    jsonLd = [serviceSchema(slug), faqSchema(SERVICE_DETAILS[slug].faq), breadcrumbSchema([['Home', '/'], ['Practice areas', '/practice-areas'], [SERVICE_DETAILS[slug].short, path]])];
  } else if (seo) jsonLd = breadcrumbSchema([['Home', '/'], [seo.h1, path]]);
  return seo ? <SeoTags seo={seo} path={path} jsonLd={jsonLd} /> : null;
}
function SeoTags({ seo, path, jsonLd }) {
  useSeo({ title: seo.title, description: seo.description, path, jsonLd, noindex: seo.noindex });
  return null;
}

/* Anonymous visit counter by country/city for the admin "Visitors" report. */
function VisitTracker() {
  const { pathname } = useLocation();
  const { consent } = useUI();
  useEffect(() => { trackPage(pathname, consent); }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) { el.scrollIntoView(); return; }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

/*
 * Fade-and-rise on scroll for elements with the `reveal` class. Content stays visible if JS,
 * IntersectionObserver or motion are unavailable (the hidden state is only applied under html.js-reveal).
 */
function RevealManager() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    document.documentElement.classList.add('js-reveal');
    const io = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    const scan = () => document.querySelectorAll('.reveal:not(.in)').forEach((el) => io.observe(el));
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.getElementById('main') || document.body, { childList: true, subtree: true });
    // Safety net: anything already on or above the screen is shown even if the observer missed it
    // (fast jumps, hot reloads, translated pages), so content can never stay invisible.
    const sweep = () => document.querySelectorAll('.reveal:not(.in)').forEach((el) => {
      if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('in');
    });
    let tick = 0;
    const onScroll = () => { clearTimeout(tick); tick = setTimeout(sweep, 150); };
    window.addEventListener('scroll', onScroll, { passive: true });
    const first = setTimeout(sweep, 1200);
    return () => { io.disconnect(); mo.disconnect(); window.removeEventListener('scroll', onScroll); clearTimeout(tick); clearTimeout(first); };
  }, [pathname]);
  return null;
}

export default function PublicLayout() {
  const { native } = useUI();
  return (
    <div lang={native}>
      <RouteSeo />
      <VisitTracker />
      <ScrollManager />
      <RevealManager />
      <TopBar />
      <main id="main">
        <Outlet />
      </main>
      <Footer />
      <FloatingActions />
      <CookieBanner />
      <CookieModal />
      <DisclaimerModal />
      <EnquiryPopup />
      <Toast />
    </div>
  );
}

/* Consent checkboxes required on every form that collects personal data (DPDP Act, 2023). */
export function ConsentChecks({ value, onChange, name }) {
  return (
    <>
      <label className="check">
        <input type="checkbox" name={name} checked={value.consent} onChange={(e) => onChange({ ...value, consent: e.target.checked })} />
        <span>I consent to Y&amp;S Legal using my details only to respond to this query, as described in the <Link to="/legal/privacy">Privacy Notice</Link> (DPDP Act, 2023). I can withdraw consent any time.</span>
      </label>
      <label className="check">
        <input type="checkbox" checked={value.newsletter} onChange={(e) => onChange({ ...value, newsletter: e.target.checked })} />
        <span>Optional: send me Y&amp;S Legal updates and newsletters. I can unsubscribe any time.</span>
      </label>
    </>
  );
}
