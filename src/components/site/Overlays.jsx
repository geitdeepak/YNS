import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Icon from '../Icon';
import Logo from '../Logo';
import ChatPanel from '../ChatPanel';
import { useUI } from '../../state/UIContext';
import { useData } from '../../state/DataContext';
import { isEmail, isPhone, telHref, waHref } from '../../lib/utils';
import { SERVICE_OPTIONS } from '../../data/content';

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
// Closing hides it for this visit (browser session); submitting hides it for good.
// Closed or sent on this page load. Kept in memory only, so every refresh (or new visit) shows the
// pop-up again, while moving between pages of the site does not.
let enquiryDoneThisLoad = false;
// Someone already typing in a form on the page (contact, service, careers…) shouldn't be interrupted by the pop-up.
let usingAForm = false;
if (typeof document !== 'undefined') {
  document.addEventListener('focusin', (e) => {
    const el = e.target;
    if (el?.matches?.('input, textarea, select') && el.closest('form') && !el.closest('.enquiry-modal, .chat-form')) usingAForm = true;
  });
}
const enquiryDone = () => enquiryDoneThisLoad || usingAForm;
// Older versions remembered it in the browser; clear that so those visitors see it again too.
try { sessionStorage.removeItem('yns-enquiry-closed'); localStorage.removeItem('yns-enquiry-sent'); } catch { /* storage blocked */ }

/*
 * "Tell us what you need" — opens by itself for new visitors a few seconds after they arrive
 * (after the disclaimer), on every page load. Once closed or sent it stays away until the next refresh.
 */
export function EnquiryPopup() {
  const { disclaimerOk, openChat, chat, cookieModal } = useUI();
  const { settings, addLead } = useData();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: '', phone: '', email: '', service: '', consent: false });
  const [err, setErr] = useState('');
  const [sent, setSent] = useState(false);

  const disclaimerDone = settings.disclaimerEnabled === false || disclaimerOk;
  const eligible = settings.enquiryPopup !== false && disclaimerDone && pathname !== '/assistant' && !pathname.startsWith('/legal') && !pathname.startsWith('/contact') && !pathname.startsWith('/careers');

  useEffect(() => {
    if (!eligible || open || chat.open || cookieModal || enquiryDone()) return undefined;
    const delay = Math.max(0, Number(settings.enquiryPopupDelay ?? 4)) * 1000;
    const id = setTimeout(() => { if (!enquiryDone()) setOpen(true); }, delay);
    return () => clearTimeout(id);
  }, [eligible, open, chat.open, cookieModal, settings.enquiryPopupDelay]);

  const close = () => { enquiryDoneThisLoad = true; setOpen(false); };

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && close();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open]);

  if (!open) return null;

  const submit = (e) => {
    e.preventDefault();
    if (!f.name.trim()) return setErr('Please enter your name.');
    if (!isPhone(f.phone)) return setErr('Please enter a valid phone number.');
    if (f.email.trim() && !isEmail(f.email)) return setErr('Please check your email address, or leave it empty.');
    if (!f.service) return setErr('Please choose a service area.');
    if (!f.consent) return setErr('Please give consent so we can contact you.');
    addLead({ n: f.name.trim(), p: f.phone.trim(), e: f.email.trim().toLowerCase(), s: f.service, src: 'Website form', m: 'Enquiry from the “Tell us what you need” pop-up.' });
    enquiryDoneThisLoad = true;
    setErr(''); setSent(true);
  };

  return (
    <div className="modal-backdrop enquiry-backdrop" onClick={(e) => e.target === e.currentTarget && close()}>
      <section className="modal enquiry-modal" role="dialog" aria-modal="true" aria-labelledby="enq-title">
        <div className="row gap-12" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Logo sub={false} onLight className="enquiry-logo" />
          <button type="button" className="icon-btn" style={{ width: 40, height: 40, flexBasis: 40 }} onClick={close} aria-label="Close"><Icon name="close" size={16} /></button>
        </div>

        {sent ? (
          <div className="stack gap-12" style={{ padding: '8px 0' }}>
            <div className="success-box" role="status">Thank you, {f.name.trim().split(' ')[0]} — a lawyer will call you within one working day.</div>
            <button type="button" className="btn btn-navy" onClick={() => setOpen(false)}>Continue to the website</button>
          </div>
        ) : (
          <form className="stack gap-12" onSubmit={submit} noValidate>
            <div className="stack gap-6">
              <p className="eyebrow" style={{ fontSize: 11 }}>How can we help?</p>
              <h2 id="enq-title" style={{ fontSize: 28, fontWeight: 700 }}>Tell us what you <span style={{ color: 'var(--blue)' }}>need</span></h2>
              <p className="muted" style={{ fontSize: 14, lineHeight: 1.55 }}>Share a few details and a lawyer will call you back — the first call is free.</p>
            </div>
            <label className="field"><span>Your name</span><input className="input input-sm" autoComplete="name" autoFocus placeholder="Enter your name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
            <div className="enq-row">
              <label className="field"><span>Phone number</span><input className="input input-sm" inputMode="tel" autoComplete="tel" placeholder="+91" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label>
              <label className="field"><span>Email <span className="muted" style={{ fontWeight: 400 }}>(optional)</span></span><input className="input input-sm" type="email" inputMode="email" autoCapitalize="off" spellCheck={false} autoComplete="email" placeholder="you@example.com" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
            </div>
            <label className="field"><span>What kind of service do you need?</span>
              <select className="input input-sm" value={f.service} onChange={(e) => setF({ ...f, service: e.target.value })}>
                <option value="">Choose a service area</option>
                {SERVICE_OPTIONS.map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <label className="check">
              <input type="checkbox" checked={f.consent} onChange={(e) => setF({ ...f, consent: e.target.checked })} />
              <span>I consent to Y&amp;S Legal contacting me about this enquiry, as described in the <Link to="/legal/privacy" onClick={close}>Privacy Notice</Link>.</span>
            </label>
            {err && <p className="error-text" role="alert">{err}</p>}
            <button type="submit" className="btn btn-primary">Submit enquiry <Icon name="arrow" size={16} /></button>
            <div className="row gap-10 muted" style={{ fontSize: 12 }}><span className="grow" style={{ height: 1, background: 'var(--line)' }} />OR<span className="grow" style={{ height: 1, background: 'var(--line)' }} /></div>
            <div className="enquiry-alt">
              <a href={telHref(settings.phone)} className="btn btn-outline btn-sm"><Icon name="phone" size={15} />Call us</a>
              <a href={waHref(settings.whatsapp, settings.waMessage)} target="_blank" rel="noopener noreferrer" className="btn btn-wa btn-sm" onClick={close}><Icon name="whatsapp" size={15} />WhatsApp</a>
              {settings.chatEnabled && <button type="button" className="btn btn-navy btn-sm" onClick={() => { close(); openChat(); }}><Icon name="chat" size={15} />Ask us</button>}
            </div>
            <p className="muted row gap-6" style={{ fontSize: 12 }}><Icon name="lock" size={13} />Please don’t share confidential details here.</p>
          </form>
        )}
      </section>
    </div>
  );
}

export function FloatingActions() {
  const { chat, openChat, closeChat, t, noTr } = useUI();
  const { settings } = useData();
  const { pathname } = useLocation();
  const onAssistantPage = pathname === '/assistant';
  // Job pages show their own sticky "Apply" bar on phones instead of the contact bar.
  const jobPage = /^\/careers\/(?!apply\b)[^/]+$/.test(pathname);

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
          {!jobPage && <nav translate={noTr.translate} className={`quick-bar ${noTr.className || ''}`} aria-label="Quick contact">
            <a href={telHref(settings.phone)} style={{ background: 'var(--tint)', color: 'var(--navy)' }}><Icon name="phone" size={17} />{t.call}</a>
            <a href={waHref(settings.whatsapp, settings.waMessage)} target="_blank" rel="noopener noreferrer" style={{ background: 'var(--wa)', color: 'var(--wa-ink)' }}><Icon name="whatsapp" size={17} />WhatsApp</a>
            <button type="button" onClick={() => openChat()} style={{ background: 'var(--navy)', color: '#fff' }}><Icon name="chat" size={17} />{t.askUs}</button>
          </nav>}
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
