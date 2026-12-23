import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import Icon from '../Icon';
import { useUI } from '../../state/UIContext';
import { useData } from '../../state/DataContext';
import { LANGUAGES, PRACTICE_AREAS, SERVICE_PAGES } from '../../data/content';
import { telHref, waHref } from '../../lib/utils';

export function Brand({ sub = true }) {
  const { t } = useUI();
  return (
    <Link to="/" className="brand">
      <span className="brand-mark">Y&amp;S</span>
      <span className="brand-text">
        <span className="brand-name">Y&amp;S Legal</span>
        {sub && <span className="brand-sub">{t.brandSub}</span>}
      </span>
    </Link>
  );
}

export function LanguageSelect({ variant = 'pill' }) {
  const { lang, setLang, t } = useUI();
  const dark = variant === 'dark';
  return (
    <label className={dark ? 'lang-select lang-dark' : 'lang-select'}>
      <Icon name="globe" size={17} />
      <span className="sr">{t.selectLanguage}</span>
      <select value={lang} onChange={(e) => setLang(e.target.value)}>
        <optgroup label="Fully translated">
          {LANGUAGES.filter((l) => l.full).map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
        </optgroup>
        <optgroup label="Indian languages (Google Translate)">
          {LANGUAGES.filter((l) => l.group === 'in').map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
        </optgroup>
        <optgroup label="International (Google Translate)">
          {LANGUAGES.filter((l) => !l.full && !l.group).map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}
        </optgroup>
      </select>
    </label>
  );
}

export function TopBar() {
  const { t, noTr } = useUI();
  const { settings } = useData();
  return (
    <div translate={noTr.translate} className={`topbar ${noTr.className || ''}`}>
      <div className="container">
        <span>{t.disclaimerBar}</span>
        <span className="row gap-20 wrap">
          <Link to="/international-clients">For US &amp; international clients</Link>
          <a href={telHref(settings.phone)}>{settings.phone}</a>
          <a href={`mailto:${settings.email}`}>{settings.email}</a>
          <Link to="/admin/login" className="row gap-6" style={{ opacity: 0.85 }}><Icon name="lock" size={13} />Staff login</Link>
        </span>
      </div>
    </div>
  );
}

function MobileMenu({ onClose }) {
  const { t } = useUI();
  const { settings } = useData();
  const [open, setOpen] = useState('ip');
  const [q, setQ] = useState('');
  const matches = q.trim()
    ? PRACTICE_AREAS.flatMap((a) => a.services).filter((s) => s.toLowerCase().includes(q.trim().toLowerCase()))
    : null;
  const serviceLink = (s) => SERVICE_PAGES[s] || `/contact?service=${encodeURIComponent(s)}`;

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [onClose]);

  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} />
      <div className="mobile-menu dots" role="dialog" aria-modal="true" aria-label="Menu">
        <header>
          <Brand sub={false} />
          <button type="button" className="icon-btn on-dark" onClick={onClose} aria-label="Close menu"><Icon name="close" size={20} /></button>
        </header>
        <div style={{ padding: '4px 16px' }}>
          <label className="search-pill" style={{ border: 0 }}>
            <Icon name="search" />
            <span className="sr">Search services</span>
            <input placeholder="Search services" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
        </div>
        <div style={{ margin: '10px 16px 0' }}><LanguageSelect variant="dark" /></div>
        <nav aria-label="Main">
          {matches ? (
            <div className="stack" style={{ paddingTop: 10 }}>
              {matches.length === 0 && <p style={{ opacity: 0.8, padding: '12px 0' }}>No services match “{q}”.</p>}
              {matches.map((s) => <Link key={s} to={serviceLink(s)} onClick={onClose} style={{ color: '#fff', textDecoration: 'none', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,.14)' }}>{s}</Link>)}
            </div>
          ) : (
            <>
              {PRACTICE_AREAS.map((a) => (
                <div className="mm-item" key={a.id}>
                  <button type="button" aria-expanded={open === a.id} onClick={() => setOpen(open === a.id ? '' : a.id)}>
                    {a.title}<span style={{ color: 'var(--sky)' }}><Icon name={open === a.id ? 'minus' : 'plus'} /></span>
                  </button>
                  {open === a.id && (
                    <div className="mm-sub">
                      {a.services.slice(0, 6).map((s) => <Link key={s} to={serviceLink(s)} onClick={onClose}>{s}</Link>)}
                      <Link to={`/practice-areas#${a.id}`} onClick={onClose} style={{ color: 'var(--sky)', fontWeight: 600 }}>All {a.title} →</Link>
                    </div>
                  )}
                </div>
              ))}
              {[['/international-clients', 'For US clients'], ['/about', t.navAbout], ['/publications', t.navPublications], ['/careers', t.navCareers], ['/contact', t.navContact]].map(([to, label]) => (
                <div className="mm-item" key={to}><Link to={to} onClick={onClose}>{label}</Link></div>
              ))}
            </>
          )}
        </nav>
        <div className="stack gap-10" style={{ padding: '12px 16px 22px' }}>
          <Link to="/contact" className="btn btn-white" onClick={onClose}>{t.talkToLawyer}</Link>
          <div className="g2" style={{ gap: 10 }}>
            <a href={telHref(settings.phone)} className="btn btn-ghost-light">{t.call}</a>
            <a href={waHref(settings.whatsapp, settings.waMessage)} target="_blank" rel="noopener noreferrer" className="btn btn-wa">WhatsApp</a>
          </div>
        </div>
      </div>
    </>
  );
}

export function Header() {
  const { t, noTr } = useUI();
  const [menu, setMenu] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setMenu(false), [pathname]);

  // Pin a compact version of the menu bar to the top once the visitor scrolls past the hero.
  // The slot keeps the original height so the page does not jump.
  const slot = useRef(null);
  const [stuck, setStuck] = useState(false);
  const [slotH, setSlotH] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 220;
      if (next && slot.current) setSlotH(slot.current.offsetHeight);
      setStuck(next);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [['/about', t.navAbout], ['/practice-areas', t.navPractice], ['/publications', t.navPublications], ['/careers', t.navCareers], ['/contact', t.navContact]];
  return (
    <div ref={slot} className="header-slot" style={stuck ? { height: slotH } : undefined}>
    <header className={`site-header${stuck ? ' stuck' : ''}`}>
      <div className="container">
        <div translate={noTr.translate} className={`nav-pill ${noTr.className || ''}`}>
          <Brand />
          <nav className="nav-links" aria-label="Main">
            {links.map(([to, label]) => <NavLink key={to} to={to}>{label}</NavLink>)}
          </nav>
          <div className="header-actions">
            <LanguageSelect />
            <button type="button" className="icon-btn on-dark hide-md" aria-label="Search services" onClick={() => setMenu(true)}><Icon name="search" /></button>
            <Link to="/contact" className="btn btn-sky btn-sm">{t.talkToLawyer}</Link>
            <button type="button" className="icon-btn on-dark menu-btn" aria-label="Open menu" aria-expanded={menu} onClick={() => setMenu(true)}><Icon name="menu" size={20} /></button>
          </div>
        </div>
      </div>
      {menu && <MobileMenu onClose={() => setMenu(false)} />}
    </header>
    </div>
  );
}
