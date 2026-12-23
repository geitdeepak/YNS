import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Icon from '../Icon';
import ChatPanel from '../ChatPanel';
import { useUI } from '../../state/UIContext';
import { useData } from '../../state/DataContext';
import { telHref, waHref } from '../../lib/utils';

/* Bar Council of India rules: advocates may not solicit work, so visitors confirm they came of their own accord. */
export function DisclaimerModal() {
  const { disclaimerOk, acceptDisclaimer } = useUI();
  const { settings } = useData();
  const { pathname } = useLocation();
  const show = settings.disclaimerEnabled !== false && !disclaimerOk && !pathname.startsWith('/legal');
  useEffect(() => {
    if (!show) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [show]);
  if (!show) return null;
  return (
    <div className="modal-backdrop" style={{ zIndex: 120 }}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="disc-title" style={{ width: 600 }}>
        <span className="kpi-ic" style={{ width: 48, height: 48 }}><Icon name="shield" size={22} /></span>
        <h1 id="disc-title" style={{ fontSize: 26, fontWeight: 700 }}>Disclaimer &amp; confirmation</h1>
        <p className="muted" style={{ fontSize: 15, lineHeight: 1.65 }}>
          As per the rules of the Bar Council of India, advocates may not solicit work or advertise. By clicking “I agree” you confirm that:
        </p>
        <ul className="muted" style={{ fontSize: 14, lineHeight: 1.6, margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <li>you are visiting this website of your own accord, to learn about Y&amp;S Legal;</li>
          <li>there has been no advertisement, invitation or inducement from the firm or its members;</li>
          <li>nothing on this website is legal advice, and using it does not create a lawyer–client relationship.</li>
        </ul>
        <p className="muted" style={{ fontSize: 13 }}>Read our <Link to="/legal/terms">Terms of use</Link> and <Link to="/legal/privacy">Privacy Notice</Link>.</p>
        <div className="row wrap gap-10" style={{ justifyContent: 'flex-end', marginTop: 4 }}>
          <a href="https://www.barcouncilofindia.org" className="btn btn-outline" rel="noopener noreferrer">Leave</a>
          <button type="button" className="btn btn-navy" autoFocus onClick={acceptDisclaimer}>I agree</button>
        </div>
      </section>
    </div>
  );
}

export function CookieBanner() {
  const { consent, saveConsent, setCookieModal, cookieModal, disclaimerOk } = useUI();
  const { settings } = useData();
  // Wait until the disclaimer is answered so two prompts never stack.
  if (consent || cookieModal || (settings.disclaimerEnabled !== false && !disclaimerOk)) return null;
  return (
    <section className="cookie-banner" aria-label="Cookie consent">
      <span className="kpi-ic" style={{ width: 40, height: 40, flex: '0 0 40px' }}><Icon name="shield" size={20} /></span>
      <p style={{ flex: '1 1 380px', fontSize: 14, lineHeight: 1.55 }} className="muted">
        <b style={{ color: 'var(--ink)' }}>We value your privacy.</b> We use essential cookies to run this site and, only with your consent, analytics cookies to improve it. Read our <Link to="/legal/cookies">Cookie Policy</Link>.
      </p>
      <div className="row wrap gap-8">
        <button type="button" onClick={() => setCookieModal(true)} style={{ background: 'none', border: 0, color: 'var(--blue)', fontWeight: 700, fontSize: 14, padding: '8px 10px' }}>Manage preferences</button>
        <button type="button" className="btn btn-outline btn-sm" onClick={() => saveConsent({})}>Reject non-essential</button>
        <button type="button" className="btn btn-navy btn-sm" onClick={() => saveConsent({ preferences: true, analytics: true })}>Accept all</button>
      </div>
    </section>
  );
}

function Toggle({ title, text, checked, onChange, disabled }) {
  return (
    <div className="toggle-row">
      <span className="stack gap-6">
        <b className="display">{title}</b>
        <span className="muted" style={{ fontSize: 14, lineHeight: 1.5 }}>{text}</span>
      </span>
      <button type="button" role="switch" aria-checked={checked} aria-label={title} className="switch" disabled={disabled} onClick={() => onChange?.(!checked)} />
    </div>
  );
}

export function CookieModal() {
  const { cookieModal, setCookieModal, consent, saveConsent } = useUI();
  const [prefs, setPrefs] = useState({ preferences: false, analytics: false });
  useEffect(() => {
    if (cookieModal) setPrefs({ preferences: !!consent?.preferences, analytics: !!consent?.analytics });
  }, [cookieModal, consent]);
  useEffect(() => {
    if (!cookieModal) return undefined;
    const onKey = (e) => e.key === 'Escape' && setCookieModal(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [cookieModal, setCookieModal]);
  if (!cookieModal) return null;

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setCookieModal(false)}>
      <section className="modal" role="dialog" aria-modal="true" aria-labelledby="cookie-title">
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <h1 id="cookie-title" style={{ fontSize: 28, fontWeight: 700 }}>Cookie preferences</h1>
          <button type="button" className="icon-btn" style={{ width: 40, height: 40, flexBasis: 40 }} onClick={() => setCookieModal(false)} aria-label="Close"><Icon name="close" size={16} /></button>
        </div>
        <p className="muted" style={{ fontSize: 15, lineHeight: 1.6 }}>
          Choose which cookies we may use. You can change this any time from “Cookie settings” in the footer. Read our <Link to="/legal/cookies" onClick={() => setCookieModal(false)}>Cookie Policy</Link>.
        </p>
        <Toggle title="Essential cookies · Always on" text="Needed for security and to remember your cookie choice. Cannot be switched off." checked disabled />
        <Toggle title="Preferences" text="Remember your language and display settings." checked={prefs.preferences} onChange={(v) => setPrefs({ ...prefs, preferences: v })} />
        <Toggle title="Analytics" text="Help us understand which pages are useful. No personal profiles." checked={prefs.analytics} onChange={(v) => setPrefs({ ...prefs, analytics: v })} />
        <Toggle title="Marketing" text="Not used on this website." checked={false} disabled />
        <div className="row wrap gap-10" style={{ justifyContent: 'flex-end', marginTop: 6 }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => saveConsent({})}>Reject non-essential</button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => saveConsent(prefs)}>Save my choices</button>
          <button type="button" className="btn btn-navy btn-sm" onClick={() => saveConsent({ preferences: true, analytics: true })}>Accept all</button>
        </div>
      </section>
    </div>
  );
}

/* Floating chat button + popover (desktop), WhatsApp FAB, and bottom quick-contact bar (mobile). */
export function FloatingActions() {
  const { chat, openChat, closeChat, t, noTr } = useUI();
  const { settings } = useData();
  const { pathname } = useLocation();
  const onAssistantPage = pathname === '/assistant';

  useEffect(() => { closeChat(); }, [pathname, closeChat]);
  useEffect(() => {
    if (!chat.open) return undefined;
    const onKey = (e) => e.key === 'Escape' && closeChat();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [chat.open, closeChat]);

  if (onAssistantPage || !settings.chatEnabled) {
    return onAssistantPage ? null : (
      <a href={waHref(settings.whatsapp, settings.waMessage)} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" className="fab-wa"><Icon name="whatsapp" size={26} /></a>
    );
  }

  return (
    <>
      {!chat.open && (
        <>
          <button type="button" translate={noTr.translate} className={`fab-chat ${noTr.className || ''}`} onClick={() => openChat()}><Icon name="chat" size={20} />{t.askUs}</button>
          <a href={waHref(settings.whatsapp, settings.waMessage)} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp" className="fab-wa"><Icon name="whatsapp" size={26} /></a>
          <nav translate={noTr.translate} className={`quick-bar ${noTr.className || ''}`} aria-label="Quick contact">
            <a href={telHref(settings.phone)} style={{ background: 'var(--tint)', color: 'var(--navy)' }}><Icon name="phone" size={17} />{t.call}</a>
            <a href={waHref(settings.whatsapp, settings.waMessage)} target="_blank" rel="noopener noreferrer" style={{ background: 'var(--wa)', color: 'var(--wa-ink)' }}><Icon name="whatsapp" size={17} />WhatsApp</a>
            <button type="button" onClick={() => openChat()} style={{ background: 'var(--navy)', color: '#fff' }}><Icon name="chat" size={17} />{t.askUs}</button>
          </nav>
        </>
      )}
      {chat.open && (
        <div className="chat-popover" role="dialog" aria-modal="false" aria-label={t.chatTitle}>
          <ChatPanel key={chat.key} seed={chat.seed} onClose={closeChat} compact />
        </div>
      )}
    </>
  );
}

export function Toast() {
  const { toast } = useUI();
  return toast ? <div className="toast" role="status">{toast}</div> : null;
}
