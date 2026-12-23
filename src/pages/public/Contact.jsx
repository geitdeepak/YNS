import { useState } from 'react';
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
  const [err, setErr] = useState('');
  const [sent, setSent] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const book = mode === 'book';

  const submit = (e) => {
    e.preventDefault();
    if (!f.name.trim()) return setErr('Please enter your full name.');
    if (!isEmail(f.email)) return setErr('Please enter a valid email address.');
    if (!isPhone(f.phone)) return setErr('Please enter a valid phone / WhatsApp number.');
    if (!f.service) return setErr('Please choose a service.');
    if (book && !f.date) return setErr('Please choose a preferred date.');
    if (!book && !f.message.trim()) return setErr('Please tell us briefly what you need.');
    if (!f.consent) return setErr('Please give consent so we can respond to your query.');
    const msg = book
      ? `Free consultation request — ${f.meeting}, ${f.date} at ${f.time} IST.${f.company ? ` Company: ${f.company}.` : ''}`
      : `${f.message.trim()}${f.company ? ` (Company: ${f.company})` : ''}`;
    addLead({ n: f.name.trim(), e: f.email.trim(), p: f.phone.trim(), s: f.service, src: 'Website form', m: msg, booking: book ? { date: f.date, time: f.time, meeting: f.meeting } : null });
    if (f.newsletter) subscribe(f.email, 'Contact form');
    setSent(true); setErr(''); setF({ ...empty, service: '', message: '' });
  };

  if (sent) {
    return (
      <div className="stack gap-16">
        <div className="success-box" role="status">
          {book ? 'Thank you — your consultation request is in. We will confirm the time by email or WhatsApp within one working day.' : 'Thank you — your query has reached our lawyers. A lawyer will reply within one working day.'}
        </div>
        <button type="button" className="btn btn-outline" style={{ alignSelf: 'flex-start' }} onClick={() => setSent(false)}>Send another</button>
      </div>
    );
  }

  const serviceSelect = (
    <label className="field"><span>{book ? 'Service' : 'What do you need help with?'}</span>
      <select className="input" value={f.service} onChange={set('service')}>
        <option value="">Choose a service</option>
        {SERVICE_OPTIONS.map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  );

  return (
    <form className="stack gap-16" onSubmit={submit} noValidate>
      <div className="grid-form-2">
        <label className="field"><span>Full name</span><input className="input" placeholder="Your name" autoComplete="name" value={f.name} onChange={set('name')} /></label>
        <label className="field"><span>Company (optional)</span><input className="input" placeholder="Company" autoComplete="organization" value={f.company} onChange={set('company')} /></label>
        <label className="field"><span>Email</span><input className="input" type="email" placeholder="you@example.com" autoComplete="email" value={f.email} onChange={set('email')} /></label>
        <label className="field"><span>Phone / WhatsApp</span><input className="input" inputMode="tel" placeholder="+91" autoComplete="tel" value={f.phone} onChange={set('phone')} /></label>
      </div>
      {book ? (
        <>
          <div className="grid-form-3">
            {serviceSelect}
            <label className="field"><span>Preferred date</span><input className="input" type="date" min={today} value={f.date} onChange={set('date')} /></label>
            <label className="field"><span>Time (IST)</span><select className="input" value={f.time} onChange={set('time')}>{SLOTS.map((s) => <option key={s}>{s}</option>)}</select></label>
          </div>
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend className="label" style={{ marginBottom: 8 }}>Meeting type</legend>
            <div className="row wrap" style={{ gap: 18, fontSize: 15 }}>
              {['Video call', 'Phone', 'Office visit'].map((m) => (
                <label key={m} className="row gap-6"><input type="radio" name="meeting" checked={f.meeting === m} onChange={() => setF({ ...f, meeting: m })} /> {m}</label>
              ))}
            </div>
          </fieldset>
        </>
      ) : (
        <>
          {serviceSelect}
          <label className="field"><span>Your message</span><textarea className="input" rows={5} placeholder="Tell us briefly. Please don’t share confidential details here." value={f.message} onChange={set('message')} /></label>
        </>
      )}
      <ConsentChecks value={f} onChange={setF} />
      {err && <p className="error-text" role="alert">{err}</p>}
      <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>{book ? 'Request a free consultation' : 'Send query'}</button>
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
        <div className="container g4" style={{ gap: 16 }}>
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
            <div className="card" style={{ overflow: 'hidden' }}>
              <iframe title="Office location" style={{ border: 0, width: '100%', height: 220, display: 'block', background: 'var(--tint)' }} loading="lazy"
                referrerPolicy="no-referrer-when-downgrade" src={`https://maps.google.com/maps?q=${encodeURIComponent(settings.address.replace(/\[.*?\],?\s*/g, '') || 'Delhi NCR')}&output=embed`} />
              <div className="stack gap-10 muted" style={{ padding: 22, fontSize: 15, lineHeight: 1.6 }}>
                <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--ink)' }}>Visit our office</h2>
                <p>{settings.address}</p>
                <p>{settings.hours}</p>
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`} target="_blank" rel="noopener noreferrer" className="link-arrow" style={{ color: 'var(--blue)' }}>Get directions <Icon name="arrow" size={16} /></a>
              </div>
            </div>
            <div className="stack gap-10" style={{ background: 'var(--soft)', borderRadius: 24, padding: 22 }}>
              <b className="display" style={{ fontSize: 17 }}>What happens next</b>
              <ol className="muted stack gap-6" style={{ margin: 0, paddingLeft: 20, fontSize: 14, lineHeight: 1.5 }}>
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
