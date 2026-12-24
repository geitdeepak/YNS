import { useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Icon from '../../components/Icon';
import PageHero from '../../components/site/PageHero';
import { ConsentChecks } from '../../components/site/PublicLayout';
import { useData } from '../../state/DataContext';
import { CONTACT_FAQ, SERVICE_OPTIONS } from '../../data/content';
import { FaqSection } from './Misc';
import { isEmail, isPhone, telHref, waHref } from '../../lib/utils';

const SLOTS = ['10:00', '12:00', '15:00', '17:00'];

function matchService(raw) {
  if (!raw) return '';
  const r = raw.toLowerCase();
  const direct = SERVICE_OPTIONS.find((o) => o.toLowerCase() === r);
  if (direct) return direct;
  if (/trademark|brand|trade secret/.test(r)) return 'Trademark';
  if (/patent|plant|pct/.test(r)) return 'Patent';
  if (/copyright|design/.test(r)) return 'Copyright / Design';
  if (/iso|hallmark|fssai|isi|msme|certification/.test(r)) return 'Certification (ISO / FSSAI / MSME)';
  if (/e-commerce/.test(r)) return 'E-commerce';
  if (/family/.test(r)) return 'Family / property dispute';
  if (/company|llp|proprietorship|partnership|section 8|competition/.test(r)) return 'Company / Corporate';
  if (/contract|licensing/.test(r)) return 'Contracts';
  if (/rera|real estate|property/.test(r)) return 'Property / RERA';
  if (/litigation|criminal|consumer|dispute|civil/.test(r)) return 'Litigation / dispute';
  return 'Something else';
}

function ContactForm({ mode, preset }) {
  const { addLead, subscribe } = useData();
  const today = new Date().toISOString().slice(0, 10);
  const empty = { name: '', company: '', email: '', phone: '', service: matchService(preset), message: preset && !SERVICE_OPTIONS.includes(preset) ? `I need help with: ${preset}` : '', date: '', time: SLOTS[0], meeting: 'Video call', consent: false, newsletter: false };
  const [f, setF] = useState(empty);
  const [errs, setErrs] = useState({});
  const [sent, setSent] = useState(false);
  const formRef = useRef(null);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); if (errs[k]) setErrs({ ...errs, [k]: '' }); };
  const book = mode === 'book';

  const submit = (e) => {
    e.preventDefault();
    const x = {};
    if (!f.name.trim()) x.name = 'Please enter your full name.';
    if (!isPhone(f.phone)) x.phone = 'Please enter a valid phone / WhatsApp number (10 digits).';
    if (!isEmail(f.email)) x.email = 'Please enter a valid email address.';
    if (!f.service) x.service = 'Please choose a service.';
    if (book && !f.date) x.date = 'Please choose a preferred date.';
    if (!book && !f.message.trim()) x.message = 'Please tell us briefly what you need.';
    if (!f.consent) x.consent = 'Please tick the consent box so we can respond.';
    setErrs(x);
    const first = Object.keys(x)[0];
    if (first) {
      setTimeout(() => {
        const el = formRef.current?.querySelector(`[name="${first}"]`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el?.focus({ preventScroll: true });
      }, 30);
      return undefined;
    }
    const msg = book
      ? `Free consultation request — ${f.meeting}, ${f.date} at ${f.time} IST.${f.company ? ` Company: ${f.company}.` : ''}`
      : `${f.message.trim()}${f.company ? ` (Company: ${f.company})` : ''}`;
    addLead({ n: f.name.trim(), e: f.email.trim(), p: f.phone.trim(), s: f.service, src: 'Website form', m: msg, booking: book ? { date: f.date, time: f.time, meeting: f.meeting } : null });
    if (f.newsletter) subscribe(f.email, 'Contact form');
    setSent(true); setErrs({}); setF({ ...empty, service: '', message: '' });
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 30);
    return undefined;
  };
  const er = (k) => errs[k] && <span className="error-text">{errs[k]}</span>;

  if (sent) {
    return (
      <div className="stack gap-16" ref={formRef}>
        <div className="success-box" role="status">
          {book ? 'Thank you — your consultation request is in. We will confirm the time by email or WhatsApp within one working day.' : 'Thank you — your query has reached our lawyers. A lawyer will reply within one working day.'}
        </div>
        <button type="button" className="btn btn-outline" style={{ alignSelf: 'flex-start' }} onClick={() => setSent(false)}>Send another</button>
      </div>
    );
  }

  const serviceSelect = (
    <label className="field"><span>{book ? 'Service' : 'What do you need help with?'}</span>
      <select className="input" name="service" value={f.service} onChange={set('service')} aria-invalid={!!errs.service}>
        <option value="">Choose a service</option>
        {SERVICE_OPTIONS.map((o) => <option key={o}>{o}</option>)}
      </select>
      {er('service')}
    </label>
  );

  return (
    <form className="stack gap-16 contact-form" onSubmit={submit} noValidate ref={formRef}>
      <div className="grid-form-2">
        <label className="field"><span>Full name</span><input className="input" name="name" placeholder="Your name" autoComplete="name" enterKeyHint="next" value={f.name} onChange={set('name')} aria-invalid={!!errs.name} />{er('name')}</label>
        <label className="field"><span>Phone / WhatsApp</span><input className="input" name="phone" type="tel" inputMode="tel" placeholder="+91 98XXX XXXXX" autoComplete="tel" enterKeyHint="next" value={f.phone} onChange={set('phone')} aria-invalid={!!errs.phone} />{er('phone')}</label>
        <label className="field"><span>Email</span><input className="input" name="email" type="email" inputMode="email" autoCapitalize="off" autoCorrect="off" spellCheck={false} placeholder="you@example.com" autoComplete="email" enterKeyHint="next" value={f.email} onChange={set('email')} aria-invalid={!!errs.email} />{er('email')}</label>
        <label className="field"><span>Company <span className="opt">(optional)</span></span><input className="input" name="company" placeholder="Company name" autoComplete="organization" enterKeyHint="next" value={f.company} onChange={set('company')} /></label>
      </div>
      {book ? (
        <>
          <div className="grid-form-3">
            {serviceSelect}
            <label className="field"><span>Preferred date</span><input className="input" name="date" type="date" min={today} value={f.date} onChange={set('date')} aria-invalid={!!errs.date} />{er('date')}</label>
            <fieldset className="field slot-field slot-time">
              <legend>Time (IST)</legend>
              <div className="pick-chips" role="radiogroup" aria-label="Time (IST)">
                {SLOTS.map((s) => <button key={s} type="button" role="radio" aria-checked={f.time === s} className={f.time === s ? 'on' : ''} onClick={() => setF({ ...f, time: s })}>{s}</button>)}
              </div>
            </fieldset>
          </div>
          <fieldset className="field slot-field slot-meet">
            <legend>Meeting type</legend>
            <div className="pick-chips" role="radiogroup" aria-label="Meeting type">
              {[['Video call', 'chat'], ['Phone', 'phone'], ['Office visit', 'building']].map(([m, ic]) => (
                <button key={m} type="button" role="radio" aria-checked={f.meeting === m} className={f.meeting === m ? 'on' : ''} onClick={() => setF({ ...f, meeting: m })}><Icon name={ic} size={15} />{m}</button>
              ))}
            </div>
          </fieldset>
        </>
      ) : (
        <>
          {serviceSelect}
          <label className="field"><span>Your message</span><textarea className="input" name="message" rows={5} placeholder="Tell us briefly. Please don’t share confidential details here." value={f.message} onChange={set('message')} aria-invalid={!!errs.message} />{er('message')}</label>
        </>
      )}
      <div className={`consent-box${errs.consent ? ' bad' : ''}`}>
        <ConsentChecks value={f} onChange={(v) => { setF(v); if (v.consent && errs.consent) setErrs({ ...errs, consent: '' }); }} name="consent" />
      </div>
      {er('consent')}
      {Object.values(errs).filter(Boolean).length > 1 && <p className="error-text" role="alert">Please fix the {Object.values(errs).filter(Boolean).length} highlighted fields.</p>}
      <button type="submit" className="btn btn-primary contact-submit">{book ? 'Request a free consultation' : 'Send query'}</button>
    </form>
  );
}

export default function Contact() {
  const { settings } = useData();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'book' ? 'book' : 'query';
  const preset = params.get('service') || '';
  const setTab = (k) => setParams((p) => { const n = new URLSearchParams(p); if (k === 'book') n.set('tab', 'book'); else n.delete('tab'); return n; }, { replace: true });

  const cards = [
    { href: telHref(settings.phone), icon: 'phone', title: 'Call us', text: settings.phone },
    { href: waHref(settings.whatsapp, settings.waMessage), icon: 'whatsapp', title: 'WhatsApp', text: 'Chat with a lawyer', wa: true, ext: true },
    { href: `mailto:${settings.email}`, icon: 'mail', title: 'Email', text: settings.email },
    { to: '/assistant', icon: 'chat', title: 'Ask the assistant', text: 'Instant answers, 24×7' },
  ];

  return (
    <>
      <PageHero title={<>Let’s talk about <em className="serif">your matter</em></>} eyebrow="Contact us" art="/img/art-contract.svg" crumbs={[['Contact us']]} lead="Send a query or book a free 15-minute call. A lawyer replies within one working day." />
      <section className="overlap" style={{ marginTop: -56 }}>
        <div className="container g4 contact-cards" style={{ gap: 16 }}>
          {cards.map((c) => {
            const inner = (
              <>
                <span className="kpi-ic" style={{ width: 44, height: 44, ...(c.wa ? { background: '#DCFCE7', color: '#0B6B32' } : {}) }}><Icon name={c.icon} size={22} /></span>
                <b className="display" style={{ fontSize: 17 }}>{c.title}</b>
                <span className="muted" style={{ fontSize: 14, overflowWrap: 'anywhere' }}>{c.text}</span>
              </>
            );
            const style = { padding: 22, textDecoration: 'none', color: 'var(--ink)', display: 'flex', flexDirection: 'column', gap: 10 };
            return c.to
              ? <Link key={c.title} to={c.to} className="float-panel contact-card" style={style}>{inner}</Link>
              : <a key={c.title} href={c.href} className="float-panel contact-card" style={style} {...(c.ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{inner}</a>;
          })}
        </div>
      </section>

      <section className="container" style={{ paddingTop: 56, paddingBottom: 96 }}>
        <div className="two-col">
          <div className="main card stack gap-20" style={{ padding: 'clamp(20px, 4vw, 32px)' }}>
            <div role="tablist" aria-label="Form type" className="row wrap" style={{ gap: 4, background: 'var(--soft)', borderRadius: 999, padding: 5 }}>
              {[['query', 'Send a query'], ['book', 'Book a free call']].map(([k, l]) => (
                <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className="grow"
                  style={{ border: 0, borderRadius: 999, padding: '12px 16px', fontSize: 14, fontWeight: 700, background: tab === k ? 'var(--navy)' : 'transparent', color: tab === k ? '#fff' : 'var(--ink)' }}>{l}</button>
              ))}
            </div>
            <ContactForm key={`${tab}-${preset}`} mode={tab} preset={preset} />
          </div>
          <div className="aside stack gap-16">
            <div className="card office-card" style={{ overflow: 'hidden' }}>
              <iframe title="Office location" className="office-map" style={{ border: 0, width: '100%', height: 220, display: 'block', background: 'var(--tint)' }} loading="lazy"
                referrerPolicy="no-referrer-when-downgrade" src={`https://maps.google.com/maps?q=${encodeURIComponent(settings.address.replace(/\[.*?\],?\s*/g, '') || 'Delhi NCR')}&output=embed`} />
              <div className="stack gap-10 muted" style={{ padding: 22, fontSize: 15, lineHeight: 1.6 }}>
                <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--ink)' }}>Visit our office</h2>
                <p>{settings.address}</p>
                <p>{settings.hours}</p>
                <div className="office-acts">
                  <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`} target="_blank" rel="noopener noreferrer" className="link-arrow" style={{ color: 'var(--blue)' }}>Get directions <Icon name="arrow" size={16} /></a>
                  <a href={telHref(settings.phone)} className="office-call"><Icon name="phone" size={16} />Call before you visit</a>
                </div>
              </div>
            </div>
            <div className="stack gap-10 next-box" style={{ background: 'var(--soft)', borderRadius: 24, padding: 22 }}>
              <b className="display" style={{ fontSize: 17 }}>What happens next</b>
              <ol className="muted stack gap-6 next-steps" style={{ margin: 0, paddingLeft: 20, fontSize: 14, lineHeight: 1.5 }}>
                <li>We read your query the same day.</li>
                <li>A lawyer replies within one working day.</li>
                <li>You get a clear next step, with no obligation.</li>
              </ol>
            </div>
          </div>
        </div>
      </section>
      <FaqSection soft cta={false} eyebrow="Before you write" title={<>Good to <em className="serif">know</em></>} text="Quick answers about how we handle your query, the free call and fees." items={CONTACT_FAQ} />
    </>
  );
}
