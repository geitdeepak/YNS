import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { STRINGS } from '../data/i18n';
import { LANGUAGES } from '../data/content';

/* Language, cookie consent, chat widget and toast state for the public site. */
const UIContext = createContext(null);
const LANG_KEY = 'yns-lang';
const CONSENT_KEY = 'yns-cookie-consent';
const DISCLAIMER_KEY = 'yns-disclaimer';

const readCookie = (name) => document.cookie.split('; ').find((c) => c.startsWith(`${name}=`))?.split('=')[1];

function setGoogTrans(code) {
  const host = window.location.hostname;
  const expire = 'expires=Thu, 01 Jan 1970 00:00:00 GMT';
  ['', `domain=${host};`, `domain=.${host};`].forEach((d) => { document.cookie = `googtrans=; ${d} path=/; ${expire}`; });
  if (code) document.cookie = `googtrans=/en/${code}; path=/`;
}

function loadGoogleTranslate() {
  if (document.getElementById('gt-script')) return;
  window.googleTranslateElementInit = () => {
    // eslint-disable-next-line no-new
    new window.google.translate.TranslateElement({ pageLanguage: 'en', autoDisplay: false }, 'gt-holder');
  };
  const holder = document.createElement('div');
  holder.id = 'gt-holder';
  holder.style.display = 'none';
  document.body.appendChild(holder);
  const s = document.createElement('script');
  s.id = 'gt-script';
  // translate.googleapis.com serves the same loader and is reachable on networks that block translate.google.com.
  s.src = 'https://translate.googleapis.com/translate_a/element.js?cb=googleTranslateElementInit';
  document.body.appendChild(s);
}

export function UIProvider({ children }) {
  // Hindi/English are native; anything else is a Google Translate code read from the googtrans cookie.
  // The googtrans cookie is the source of truth for the current language.
  const [lang] = useState(() => {
    const gt = readCookie('googtrans')?.split('/')[2];
    // A language we no longer offer (e.g. an Indian language other than Hindi) falls back to English.
    if (gt && LANGUAGES.some((l) => l.code === gt)) return gt;
    if (gt) setGoogTrans(null);
    // A remembered Hindi preference (only stored with consent) re-applies on the next visit.
    if (localStorage.getItem(LANG_KEY) === 'hi') { setGoogTrans('hi'); return 'hi'; }
    return 'en';
  });
  const [consent, setConsentState] = useState(() => {
    try { return JSON.parse(localStorage.getItem(CONSENT_KEY)); } catch { return null; }
  });
  const [cookieModal, setCookieModal] = useState(false);
  // Bar Council of India disclaimer: accepted once per browser (stored as an essential, functional value).
  const [disclaimerOk, setDisclaimerOk] = useState(() => localStorage.getItem(DISCLAIMER_KEY) === '1');
  const acceptDisclaimer = useCallback(() => { localStorage.setItem(DISCLAIMER_KEY, '1'); setDisclaimerOk(true); }, []);
  const [chat, setChat] = useState({ open: false, seed: null, key: 0 });
  const [toast, setToast] = useState('');
  const toastTimer = useRef();

  const native = lang === 'hi' ? 'hi' : 'en';
  const t = STRINGS[native];
  // Spread onto elements that show our hand-written Hindi so Google Translate doesn't re-translate them.
  const noTr = useMemo(() => (native === 'hi' ? { translate: 'no', className: 'notranslate' } : {}), [native]);

  useEffect(() => {
    document.documentElement.lang = native;
    // Hindi uses our hand-written strings where we have them (header, home, assistant);
    // Google Translate fills in the rest of the page. Other languages are fully machine-translated.
    if (lang !== 'en') loadGoogleTranslate();
  }, [lang, native]);

  // The page must reload for Google Translate to start or stop cleanly.
  const setLang = useCallback((code) => {
    if (!code || code === lang) return;
    // Only remember the choice across visits when preference cookies are allowed.
    if (consent?.preferences) localStorage.setItem(LANG_KEY, code === 'hi' ? 'hi' : 'en');
    else localStorage.removeItem(LANG_KEY);
    setGoogTrans(code === 'en' ? null : code);
    window.location.reload();
  }, [lang, consent]);

  const saveConsent = useCallback((c) => {
    const v = { essential: true, preferences: !!c.preferences, analytics: !!c.analytics, marketing: false, at: new Date().toISOString() };
    localStorage.setItem(CONSENT_KEY, JSON.stringify(v));
    if (!v.preferences) localStorage.removeItem(LANG_KEY);
    setConsentState(v);
    setCookieModal(false);
  }, []);

  const showToast = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 3200);
  }, []);

  const openChat = useCallback((seed = null) => setChat((c) => ({ open: true, seed, key: seed ? c.key + 1 : c.key })), []);
  const closeChat = useCallback(() => setChat((c) => ({ ...c, open: false })), []);

  const value = useMemo(() => ({
    lang, setLang, t, native, noTr, consent, saveConsent, cookieModal, setCookieModal, chat, openChat, closeChat, toast, showToast, disclaimerOk, acceptDisclaimer,
  }), [lang, setLang, t, native, noTr, consent, saveConsent, cookieModal, chat, openChat, closeChat, toast, showToast, disclaimerOk, acceptDisclaimer]);

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export const useUI = () => useContext(UIContext);
