import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon';
import PageHero from '../../components/site/PageHero';
import { CtaBand } from '../../components/site/Footer';
import { ConsentChecks } from '../../components/site/PublicLayout';
import { useData } from '../../state/DataContext';
import { isEmail, isPhone, waHref } from '../../lib/utils';

const STEPS = [
  ['Trademark search', 'We check the registry for similar marks before you file.'],
  ['Filing', 'We prepare and file in the right class.'],
  ['Examination', 'We reply to any objection from the Registry.'],
  ['Publication', 'The mark is published for opposition.'],
  ['Registration', 'The certificate is issued.'],
];
const FAQ = ['Can I use ™ before registration?', 'What if my application gets an objection?', 'How long is a registration valid?', 'Can I register a logo and a name together?'];

function ServiceLeadForm({ service }) {
  const { addLead, subscribe, settings } = useData();
  const empty = { name: '', phone: '', email: '', brand: '', message: '', consent: false, newsletter: false };
  const [f, setF] = useState(empty);
  const [err, setErr] = useState('');
  const [sent, setSent] = useState(false);

  const submit = (e) => {
    e.preventDefault();
    if (!f.name.trim()) return setErr('Please enter your name.');
    if (!isPhone(f.phone)) return setErr('Please enter a valid mobile number.');
    if (f.email && !isEmail(f.email)) return setErr('Please check your email address.');
    if (!f.consent) return setErr('Please give consent so we can reply to your query.');
    addLead({ n: f.name.trim(), p: f.phone.trim(), e: f.email.trim(), s: service, src: 'Website form', m: [f.brand && `Brand: ${f.brand}`, f.message].filter(Boolean).join(' — ') || 'Requested a call about trademark registration.' });
    if (f.newsletter && isEmail(f.email)) subscribe(f.email, 'Service page');
    setSent(true); setErr(''); setF(empty);
  };

  return (
    <aside className="aside float-panel" style={{ overflow: 'hidden', position: 'sticky', top: 24, boxShadow: '0 24px 60px rgba(10,30,80,.14)' }}>
      <div className="dots stack gap-6" style={{ padding: '24px 26px' }}>
        <h2 style={{ fontSize: 23, fontWeight: 700 }}>Talk to a trademark lawyer</h2>
        <p style={{ fontSize: 14, color: 'rgba(255,255,255,.82)' }}>Free first call. Reply within one working day.</p>
      </div>
      <form className="stack gap-12" style={{ padding: '24px 26px' }} onSubmit={submit} noValidate>
        {sent && <div className="success-box" role="status">Thank you — a trademark lawyer will call you within one working day.</div>}
        <label className="field"><span>Full name</span><input className="input" placeholder="Your name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
        <label className="field"><span>Mobile number</span><input className="input" inputMode="tel" placeholder="+91" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label>
        <label className="field"><span>Email</span><input className="input" type="email" placeholder="you@example.com" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
        <label className="field"><span>Brand name (optional)</span><input className="input" placeholder="e.g. GreenLeaf" value={f.brand} onChange={(e) => setF({ ...f, brand: e.target.value })} /></label>
        <label className="field"><span>Your message</span><textarea className="input" rows={3} placeholder="Tell us briefly what you need" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></label>
        <ConsentChecks value={f} onChange={setF} />
        {err && <p className="error-text" role="alert">{err}</p>}
        <button type="submit" className="btn btn-primary">Send my query</button>
        <a href={waHref(settings.whatsapp, 'Hello, I want to register a trademark.')} target="_blank" rel="noopener noreferrer" className="btn btn-wa"><Icon name="whatsapp" />Chat on WhatsApp</a>
        <p className="muted row gap-6" style={{ fontSize: 12, justifyContent: 'center' }}><Icon name="lock" size={14} />Confidential · reply within 1 working day</p>
      </form>
    </aside>
  );
}

export default function ServiceTrademark() {
  return (
    <>
      <PageHero title="Trademark registration in India" crumbs={[['Practice areas', '/practice-areas'], ['Trademark registration']]}
        lead="Protect your brand name, logo or tagline. We search, file and follow your application until it is registered." pad={0} />
      <section className="dots" style={{ marginTop: -1 }}>
        <div className="container row wrap" style={{ paddingTop: 40, paddingBottom: 40, gap: '12px 0' }}>
          {[['Typical time', '[X–Y months]'], ['Who it’s for', 'Start-ups, brands, professionals'], ['Handled by', 'A trademark attorney'], ['First call', 'Free, 15 minutes']].map(([k, v]) => (
            <div key={k} className="stack gap-6" style={{ padding: '4px 20px', borderLeft: '1px solid rgba(255,255,255,.2)' }}>
              <span style={{ fontSize: 13, color: 'rgba(255,255,255,.7)' }}>{k}</span><span style={{ fontWeight: 700, fontSize: 16 }}>{v}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="container" style={{ paddingTop: 64, paddingBottom: 96 }}>
        <div className="two-col" style={{ gap: 56 }}>
          <div className="main stack" style={{ gap: 56 }}>
            <div className="stack gap-16">
              <p className="eyebrow">Why it matters</p>
              <h2 style={{ fontSize: 34, fontWeight: 700 }}>Your brand is your most visible asset</h2>
              <p className="muted" style={{ fontSize: 17, lineHeight: 1.7 }}>A registered trademark gives you the exclusive right to use your brand for your goods or services, and the legal standing to stop copies.</p>
              <div className="g3" style={{ gap: 14 }}>
                {[['Exclusive rights', 'Only you can use the mark in your class.'], ['Stop copycats', 'Take action against look-alikes.'], ['A business asset', 'License, assign or raise funds on it.']].map(([h, d]) => (
                  <div key={h} className="feature-tile">
                    <span className="kpi-ic" style={{ width: 40, height: 40, borderRadius: 12 }}><Icon name="shield" size={20} /></span>
                    <b className="display" style={{ fontSize: 17 }}>{h}</b><span className="muted" style={{ fontSize: 14, lineHeight: 1.55 }}>{d}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="stack gap-20">
              <p className="eyebrow">The process</p>
              <h2 style={{ fontSize: 34, fontWeight: 700 }}>How we register your trademark</h2>
              <ol className="timeline">
                {STEPS.map(([h, d], i) => (
                  <li key={h}>
                    <span className="dot-col"><span className="dot">{i + 1}</span>{i < STEPS.length - 1 && <span className="bar" />}</span>
                    <span className="txt"><b className="display" style={{ fontSize: 18 }}>{h}</b><span className="muted" style={{ fontSize: 15, lineHeight: 1.6 }}>{d}</span></span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="stack gap-16" style={{ background: 'var(--soft)', borderRadius: 24, padding: 30 }}>
              <h2 style={{ fontSize: 26, fontWeight: 700 }}>Documents to keep ready</h2>
              <ul className="check-list" style={{ gap: '12px 24px' }}>
                {['Brand name, logo or tagline', 'Applicant name, address and ID', 'Date you started using the brand', 'Goods or services the brand covers', 'Signed power of attorney (we prepare it)'].map((d) => (
                  <li key={d} style={{ fontSize: 15, alignItems: 'flex-start' }}><span style={{ color: 'var(--blue)' }}><Icon name="check" stroke={2.2} /></span>{d}</li>
                ))}
              </ul>
            </div>

            <div className="stack gap-12">
              <h2 style={{ fontSize: 34, fontWeight: 700, marginBottom: 8 }}>Questions people ask</h2>
              {FAQ.map((q, i) => (
                <details key={q} className="faq" open={i === 0}><summary>{q}</summary><p>[Answer to be confirmed by the firm.]</p></details>
              ))}
              <p className="muted" style={{ fontSize: 14 }}>Have another question? <Link to="/assistant">Ask our assistant</Link> or <Link to="/contact">send a query</Link>.</p>
            </div>
          </div>
          <ServiceLeadForm service="Trademark" />
        </div>
      </section>
      <CtaBand />
    </>
  );
}
