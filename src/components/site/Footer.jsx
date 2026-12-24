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
  const [bad, setBad] = useState('');
  const [done, setDone] = useState(null);
  const id = `sub-${from.replace(/\W+/g, '-').toLowerCase()}`;
  const submit = (e) => {
    e.preventDefault();
    if (!email.trim()) { setBad('Please enter your email address.'); e.currentTarget.querySelector('input')?.focus(); return; }
    if (!isEmail(email)) { setBad('That doesn’t look like a full email address — please check it.'); e.currentTarget.querySelector('input')?.focus(); return; }
    const r = subscribe(email, from);
    setDone({ email: email.trim().toLowerCase(), already: r === 'exists' });
    setEmail(''); setBad('');
  };
  const tone = dark ? 'dark' : 'light';
  return (
    <div className={`stack gap-8 sub-wrap ${tone}`}>
      {done ? (
        <div className={`sub-done ${tone}`} role="status">
          <span className="sub-done-ic"><Icon name="check" size={18} /></span>
          <span className="stack" style={{ gap: 2, minWidth: 0 }}>
            <b>{done.already ? 'You’re already subscribed' : 'You’re subscribed'}</b>
            <span className="sub-done-mail">{done.already ? `${done.email} is already on the list.` : `The next issue goes to ${done.email}.`}</span>
          </span>
          <button type="button" className="link-btn sub-again" onClick={() => setDone(null)}>Use another email</button>
        </div>
      ) : (
        <form onSubmit={submit} noValidate className={`sub-form ${tone}${bad ? ' bad' : ''}`}>
          <label htmlFor={id} className="sr">Email address</label>
          <span className="sub-ic" aria-hidden="true"><Icon name="mail" size={17} /></span>
          <input id={id} type="email" inputMode="email" autoComplete="email" autoCapitalize="off" autoCorrect="off" spellCheck={false} enterKeyHint="go"
            placeholder="Your email address" value={email} aria-invalid={!!bad} aria-describedby={bad ? `${id}-err` : undefined}
            onChange={(e) => { setEmail(e.target.value); if (bad) setBad(''); }} />
          <button type="submit" className={dark ? 'btn btn-white btn-sm' : 'btn btn-navy btn-sm'}>Subscribe</button>
        </form>
      )}
      {bad && <p id={`${id}-err`} role="alert" className={`sub-err ${tone}`}>{bad}</p>}
      <p style={{ fontSize: 12, opacity: 0.75 }}>Monthly, no spam. Unsubscribe any time. See our <Link to="/legal/privacy" style={{ textDecoration: 'underline' }}>Privacy Notice</Link>.</p>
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
            <Link to="/blogs">Blogs</Link>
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
