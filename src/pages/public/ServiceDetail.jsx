import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Icon from '../../components/Icon';
import PageHero from '../../components/site/PageHero';
import { CtaBand } from '../../components/site/Footer';
import { ConsentChecks } from '../../components/site/PublicLayout';
import { useData } from '../../state/DataContext';
import { useUI } from '../../state/UIContext';
import { isEmail, isPhone, waHref } from '../../lib/utils';
import { PRACTICE_AREAS } from '../../data/content';
import { SERVICE_DETAILS } from '../../data/services';
import { NotFoundPage } from './Misc';

// Original illustrations in public/img (drawn for this site).
const SERVICE_IMAGES = {
  'trademark-registration': '/img/trademark.svg', patent: '/img/patent.svg', 'copyright-registration': '/img/copyright.svg',
  'design-registration': '/img/brand.svg', 'company-registration': '/img/company.svg', certifications: '/img/brand.svg',
  contracts: '/img/contract.svg', disputes: '/img/justice.svg',
};

function ServiceLeadForm({ page }) {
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
    addLead({
      n: f.name.trim(), p: f.phone.trim(), e: f.email.trim(), s: page.service, src: 'Website form',
      m: [f.brand && `Brand: ${f.brand}`, f.message].filter(Boolean).join(' — ') || `Requested a call about ${page.short.toLowerCase()}.`,
    });
    if (f.newsletter && isEmail(f.email)) subscribe(f.email, 'Service page');
    setSent(true); setErr(''); setF(empty);
  };

  return (
    <aside className="aside float-panel service-form" style={{ overflow: 'hidden', boxShadow: '0 24px 60px rgba(10,30,80,.14)' }}>
      <div className="dots stack gap-6" style={{ padding: '24px 26px' }}>
        <h2 style={{ fontSize: 23, fontWeight: 700 }}>{page.formTitle}</h2>
        <p style={{ fontSize: 14, color: 'rgba(255,255,255,.82)' }}>Free first call. Reply within one working day.</p>
      </div>
      <form className="stack gap-12" style={{ padding: '24px 26px' }} onSubmit={submit} noValidate>
        {sent && <div className="success-box" role="status">Thank you — a lawyer will call you within one working day.</div>}
        <label className="field"><span>Full name</span><input className="input" autoComplete="name" placeholder="Your name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
        <label className="field"><span>Mobile number</span><input className="input" inputMode="tel" autoComplete="tel" placeholder="+91" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label>
        <label className="field"><span>Email</span><input className="input" type="email" autoComplete="email" placeholder="you@example.com" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
        {page.brandField && <label className="field"><span>Brand name (optional)</span><input className="input" placeholder="e.g. GreenLeaf" value={f.brand} onChange={(e) => setF({ ...f, brand: e.target.value })} /></label>}
        <label className="field"><span>Your message</span><textarea className="input" rows={3} placeholder="Tell us briefly what you need — avoid confidential details" value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /></label>
        <ConsentChecks value={f} onChange={setF} />
        {err && <p className="error-text" role="alert">{err}</p>}
        <button type="submit" className="btn btn-primary">Send my query</button>
        <a href={waHref(settings.whatsapp, page.waText)} target="_blank" rel="noopener noreferrer" className="btn btn-wa"><Icon name="whatsapp" />Chat on WhatsApp</a>
        <p className="muted row gap-6" style={{ fontSize: 12, justifyContent: 'center' }}><Icon name="lock" size={14} />Confidential · reply within 1 working day</p>
      </form>
    </aside>
  );
}

export default function ServiceDetail({ slug: fixedSlug }) {
  const params = useParams();
  const slug = fixedSlug || params.slug;
  const page = SERVICE_DETAILS[slug];
  const { openChat } = useUI();

  useEffect(() => {
    if (page) document.title = `${page.title} — Y&S Legal`;
    return () => { document.title = 'Y&S Legal — Advocates · IP Attorneys'; };
  }, [page]);

  if (!page) return <NotFoundPage />;
  const area = PRACTICE_AREAS.find((a) => a.id === page.area);
  const related = Object.entries(SERVICE_DETAILS).filter(([s, p]) => s !== slug && p.area === page.area).slice(0, 3);
  const others = Object.entries(SERVICE_DETAILS).filter(([s, p]) => s !== slug && p.area !== page.area).slice(0, 4 - related.length);

  return (
    <>
      <PageHero title={page.title} crumbs={[['Services', '/practice-areas'], [area.title, `/practice-areas#${area.id}`], [page.short]]} lead={page.lead} pad={0} curve={false} />
      <section className="dots" style={{ marginTop: -1 }}>
        <div className="container service-facts">
          {page.facts.map(([k, v]) => (
            <div key={k} className="stack gap-6">
              <span style={{ fontSize: 13, color: 'rgba(255,255,255,.7)' }}>{k}</span><span style={{ fontWeight: 700, fontSize: 16 }}>{v}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="container" style={{ paddingTop: 64, paddingBottom: 96 }}>
        <div className="two-col" style={{ gap: 56 }}>
          <div className="main stack" style={{ gap: 56 }}>
            <img className="service-banner" src={SERVICE_IMAGES[slug] || '/img/brand.svg'} alt="" width="1200" height="630" />
            <div className="stack gap-16" style={{ marginTop: -24 }}>
              <p className="eyebrow">Why it matters</p>
              <h2 className="service-h2">{page.whyTitle}</h2>
              <p className="muted" style={{ fontSize: 17, lineHeight: 1.7 }}>{page.whyText}</p>
              <div className="g3" style={{ gap: 14 }}>
                {page.benefits.map(([h, d]) => (
                  <div key={h} className="feature-tile">
                    <span className="kpi-ic" style={{ width: 40, height: 40, borderRadius: 12 }}><Icon name="shield" size={20} /></span>
                    <b className="display" style={{ fontSize: 17 }}>{h}</b><span className="muted" style={{ fontSize: 14, lineHeight: 1.55 }}>{d}</span>
                  </div>
                ))}
              </div>
            </div>

            {page.services && (
              <div className="stack gap-16">
                <p className="eyebrow">What we do</p>
                <ul className="check-list" style={{ gap: '12px 24px' }}>
                  {page.services.map((d) => <li key={d} style={{ fontSize: 15, alignItems: 'flex-start' }}><span style={{ color: 'var(--blue)' }}><Icon name="check" stroke={2.2} /></span>{d}</li>)}
                </ul>
              </div>
            )}

            <div className="stack gap-20">
              <p className="eyebrow">The process</p>
              <h2 className="service-h2">{page.stepsTitle}</h2>
              <ol className="timeline">
                {page.steps.map(([h, d], i) => (
                  <li key={h}>
                    <span className="dot-col"><span className="dot">{i + 1}</span>{i < page.steps.length - 1 && <span className="bar" />}</span>
                    <span className="txt"><b className="display" style={{ fontSize: 18 }}>{h}</b><span className="muted" style={{ fontSize: 15, lineHeight: 1.6 }}>{d}</span></span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="stack gap-16" style={{ background: 'var(--soft)', borderRadius: 24, padding: 'clamp(20px, 4vw, 30px)' }}>
              <h2 style={{ fontSize: 26, fontWeight: 700 }}>Documents to keep ready</h2>
              <ul className="check-list" style={{ gap: '12px 24px' }}>
                {page.docs.map((d) => (
                  <li key={d} style={{ fontSize: 15, alignItems: 'flex-start' }}><span style={{ color: 'var(--blue)' }}><Icon name="check" stroke={2.2} /></span>{d}</li>
                ))}
              </ul>
            </div>

            <div className="stack gap-12">
              <h2 className="service-h2" style={{ marginBottom: 8 }}>Questions people ask</h2>
              {page.faq.map(([q, a], i) => (
                <details key={q} className="faq" open={i === 0}><summary>{q}</summary><p>{a}</p></details>
              ))}
              <p className="muted" style={{ fontSize: 14 }}>
                Have another question?{' '}
                <button type="button" className="link-btn" onClick={() => openChat()}>Ask our assistant</button> or <Link to={`/contact?service=${encodeURIComponent(page.service)}`}>send a query</Link>.
              </p>
              <p className="muted" style={{ fontSize: 13 }}>General information only, not legal advice. <Link to="/legal/terms">Read the disclaimer</Link>.</p>
            </div>

            <div className="stack gap-12">
              <h2 style={{ fontSize: 22, fontWeight: 700 }}>Related services</h2>
              <div className="g2" style={{ gap: 10 }}>
                {[...related, ...others].map(([s, p]) => (
                  <Link key={s} to={`/practice-areas/${s}`} className="card row gap-10" style={{ justifyContent: 'space-between', borderRadius: 16, padding: '14px 16px', textDecoration: 'none', color: 'var(--ink)', fontWeight: 500 }}>
                    {p.short}<span style={{ color: 'var(--blue)' }}><Icon name="arrow" size={16} /></span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
          <ServiceLeadForm page={page} />
        </div>
      </section>
      <CtaBand />
    </>
  );
}
