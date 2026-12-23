import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../Icon';
import { Brand } from './Header';
import { useData } from '../../state/DataContext';
import { useUI } from '../../state/UIContext';
import { isEmail, telHref, waHref } from '../../lib/utils';
import { FIRM } from '../../data/content';

export function SubscribeForm({ from = 'Website footer', dark = true }) {
  const { subscribe } = useData();
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState(null);
  const submit = (e) => {
    e.preventDefault();
    if (!isEmail(email)) return setMsg({ ok: false, text: 'Please enter a valid email address.' });
    const r = subscribe(email, from);
    setMsg({ ok: true, text: r === 'exists' ? 'You are already subscribed.' : 'Subscribed. Watch your inbox for the next issue.' });
    setEmail('');
  };
  return (
    <div className="stack gap-8">
      <form onSubmit={submit} noValidate style={dark ? undefined : { display: 'flex', gap: 8, border: '1px solid var(--line-2)', borderRadius: 999, padding: 6 }}>
        <label htmlFor={`sub-${from}`} className="sr">Email address</label>
        <input id={`sub-${from}`} type="email" placeholder="Your email address" value={email} onChange={(e) => setEmail(e.target.value)}
          style={dark ? undefined : { flex: 1, border: 0, outline: 'none', padding: '0 14px', minWidth: 0 }} />
        <button type="submit" className={dark ? 'btn btn-white btn-sm' : 'btn btn-navy btn-sm'}>Subscribe</button>
      </form>
      {msg && <p role="status" style={{ fontSize: 13, color: msg.ok ? (dark ? 'var(--sky)' : 'var(--ok)') : (dark ? '#fca5a5' : 'var(--danger)') }}>{msg.text}</p>}
      <p style={{ fontSize: 12, opacity: 0.75 }}>You can unsubscribe any time. See our <Link to="/legal/privacy" style={{ textDecoration: 'underline' }}>Privacy Notice</Link>.</p>
    </div>
  );
}

export function CtaBand() {
  const { t, noTr } = useUI();
  const { settings } = useData();
  return (
    <section translate={noTr.translate} className={`container ${noTr.className || ''}`} style={{ paddingBottom: 96 }}>
      <div className="cta-band dots">
        <div className="stack gap-12">
          <h2>{t.ctaTitle}</h2>
          <p style={{ fontSize: 17, lineHeight: 1.6, color: 'rgba(255,255,255,.82)' }}>{t.ctaText}</p>
        </div>
        <div className="stack gap-10">
          <Link to="/contact" className="btn btn-white">{t.talkToLawyer}</Link>
          <a href={waHref(settings.whatsapp, settings.waMessage)} target="_blank" rel="noopener noreferrer" className="btn btn-wa"><Icon name="whatsapp" />{t.whatsappUs}</a>
          <a href={telHref(settings.phone)} style={{ color: '#fff', textDecoration: 'none', textAlign: 'center', fontWeight: 600, padding: 8 }}>{t.orCall} {settings.phone}</a>
        </div>
      </div>
    </section>
  );
}

export default function Footer() {
  const { settings } = useData();
  const { setCookieModal } = useUI();
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-news">
          <div className="stack gap-8">
            <h2 style={{ fontSize: 28, fontWeight: 700, color: '#fff' }}>Monthly IP &amp; corporate law newsletter</h2>
            <p style={{ fontSize: 15 }}>Changes in law and filing deadlines, in plain language.</p>
          </div>
          <SubscribeForm />
        </div>
        <div className="footer-cols">
          <div className="stack gap-16">
            <Brand />
            <p style={{ fontSize: 14, lineHeight: 1.7 }}>Advocates, patent and trademark attorneys in Delhi NCR, helping start-ups, companies and individuals.</p>
            <div className="row gap-8 social">
              {FIRM.social.map(([l, s, href]) => <a key={l} href={href} target="_blank" rel="noopener noreferrer" aria-label={`Y&S Legal on ${l}`}>{s}</a>)}
            </div>
          </div>
          <div className="stack gap-10" style={{ fontSize: 14 }}>
            <h3>Services</h3>
            <Link to="/practice-areas/trademark-registration">Trademark registration in India</Link>
            <Link to="/practice-areas/patent">Patent filing &amp; PCT in India</Link>
            <Link to="/practice-areas/company-registration">Company incorporation in India</Link>
            <Link to="/practice-areas/copyright-registration">Copyright registration</Link>
            <Link to="/practice-areas/contracts">Contracts</Link>
            <Link to="/practice-areas/disputes">Litigation &amp; disputes</Link>
          </div>
          <div className="stack gap-10" style={{ fontSize: 14 }}>
            <h3>Firm</h3>
            <Link to="/international-clients">For US &amp; international clients</Link>
            <Link to="/about">About us</Link>
            <Link to="/about#team">Our team</Link>
            <Link to="/publications">Publications</Link>
            <Link to="/careers">Careers</Link>
          </div>
          <div className="stack gap-12" style={{ fontSize: 14, lineHeight: 1.6 }}>
            <h3>Get in touch</h3>
            <p className="row gap-10" style={{ alignItems: 'flex-start' }}><span style={{ color: 'var(--sky)' }}><Icon name="pin" /></span>{settings.address}</p>
            <a href={telHref(settings.phone)} className="row gap-10" style={{ color: '#fff' }}><span style={{ color: 'var(--sky)' }}><Icon name="phone" /></span>{settings.phone}</a>
            <a href={`mailto:${settings.email}`} className="row gap-10" style={{ color: '#fff' }}><span style={{ color: 'var(--sky)' }}><Icon name="mail" /></span>{settings.email}</a>
            <a href={waHref(settings.whatsapp, settings.waMessage)} target="_blank" rel="noopener noreferrer" className="btn btn-wa btn-sm" style={{ alignSelf: 'flex-start', color: 'var(--wa-ink)' }}><Icon name="whatsapp" size={16} />WhatsApp</a>
            <p>{settings.hours}</p>
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container">
          <span>© {new Date().getFullYear()} Y&amp;S Legal. All rights reserved.</span>
          <span>Not legal advice or solicitation (Bar Council of India rules).</span>
          <span className="links">
            <Link to="/legal/privacy">Privacy policy</Link>
            <Link to="/legal/cookies">Cookie policy</Link>
            <Link to="/legal/terms">Terms</Link>
            <Link to="/legal/rights">DPDP rights</Link>
            <button type="button" onClick={() => setCookieModal(true)}>Cookie settings</button>
          </span>
        </div>
      </div>
    </footer>
  );
}
