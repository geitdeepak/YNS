import { useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import Footer from './Footer';
import { TopBar } from './Header';
import { CookieBanner, CookieModal, DisclaimerModal, EnquiryPopup, FloatingActions, Toast } from './Overlays';
import { useUI } from '../../state/UIContext';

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

export default function PublicLayout() {
  const { native } = useUI();
  return (
    <div lang={native}>
      <ScrollManager />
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
export function ConsentChecks({ value, onChange }) {
  return (
    <>
      <label className="check">
        <input type="checkbox" checked={value.consent} onChange={(e) => onChange({ ...value, consent: e.target.checked })} />
        <span>I consent to Y&amp;S Legal using my details only to respond to this query, as described in the <Link to="/legal/privacy">Privacy Notice</Link> (DPDP Act, 2023). I can withdraw consent any time.</span>
      </label>
      <label className="check">
        <input type="checkbox" checked={value.newsletter} onChange={(e) => onChange({ ...value, newsletter: e.target.checked })} />
        <span>Optional: send me Y&amp;S Legal updates and newsletters. I can unsubscribe any time.</span>
      </label>
    </>
  );
}
