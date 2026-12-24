import { useRef, useState } from 'react';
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
  const [errs, setErrs] = useState({});
  const [sent, setSent] = useState('');
  const formRef = useRef(null);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); if (errs[k]) setErrs({ ...errs, [k]: '' }); };

  const submit = (e) => {
    e.preventDefault();
    const x = {};
    if (!f.name.trim()) x.name = 'Please enter your name.';
    if (!isPhone(f.phone)) x.phone = 'Please enter a valid mobile number (10 digits).';
    if (f.email.trim() && !isEmail(f.email)) x.email = 'Please check your email address, or leave it empty.';
    if (!f.consent) x.consent = 'Please tick the consent box so we can reply.';
    setErrs(x);
    const first = Object.keys(x)[0];
    if (first) {
      setTimeout(() => {
        const el = formRef.current?.querySelector(`[name="${first}"]`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el?.focus({ preventScroll: true });
      }, 30);
      return;
    }
    addLead({
      n: f.name.trim(), p: f.phone.trim(), e: f.email.trim().toLowerCase(), s: page.service, src: 'Website form',
      m: [f.brand && `Brand: ${f.brand}`, f.message].filter(Boolean).join(' — ') || `Requested a call about ${page.short.toLowerCase()}.`,
    });
    if (f.newsletter && isEmail(f.email)) subscribe(f.email, 'Service page');
    setSent(f.name.trim().split(' ')[0]); setErrs({}); setF(empty);
    setTimeout(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 30);
  };
  const er = (k) => errs[k] && <span className="error-text">{errs[k]}</span>;

  return (
    <aside id="enquire" className="aside float-panel service-form" style={{ overflow: 'hidden', boxShadow: '0 24px 60px rgba(10,30,80,.14)' }}>
      <div className="dots stack gap-6 svc-form-head">
        <h2 style={{ fontSize: 23, fontWeight: 700 }}>{page.formTitle}</h2>
        <p style={{ fontSize: 14, color: 'rgba(255,255,255,.82)' }}>Free first call. Reply within one working day.</p>
      </div>
      {sent ? (
        <div className="stack gap-12 svc-form-body svc-done" ref={formRef} role="status">
          <span className="apply-done-ic" style={{ alignSelf: 'center' }}><Icon name="check" size={26} /></span>
          <b className="display" style={{ fontSize: 20, textAlign: 'center' }}>Thank you, {sent} — your query is in</b>
          <p className="muted" style={{ textAlign: 'center', lineHeight: 1.6, margin: 0 }}>A lawyer will call you within one working day. If it is urgent, message us on WhatsApp.</p>
          <a href={waHref(settings.whatsapp, page.waText)} target="_blank" rel="noopener noreferrer" className="btn btn-wa"><Icon name="whatsapp" />Chat on WhatsApp</a>
          <button type="button" className="btn btn-outline" onClick={() => setSent('')}>Send another query</button>
        </div>
      ) : (
      <form className="stack gap-12 svc-form-body svc-form" onSubmit={submit} noValidate ref={formRef}>
        <label className="field"><span>Full name</span><input className="input" name="name" autoComplete="name" enterKeyHint="next" placeholder="Your name" value={f.name} onChange={set('name')} aria-invalid={!!errs.name} />{er('name')}</label>
        <label className="field"><span>Mobile number</span><input className="input" name="phone" type="tel" inputMode="tel" autoComplete="tel" enterKeyHint="next" placeholder="+91 98XXX XXXXX" value={f.phone} onChange={set('phone')} aria-invalid={!!errs.phone} />{er('phone')}</label>
        <label className="field"><span>Email <span className="opt">(optional)</span></span><input className="input" name="email" type="email" inputMode="email" autoCapitalize="off" autoCorrect="off" spellCheck={false} autoComplete="email" enterKeyHint="next" placeholder="you@example.com" value={f.email} onChange={set('email')} aria-invalid={!!errs.email} />{er('email')}</label>
        {page.brandField && <label className="field"><span>Brand name <span className="opt">(optional)</span></span><input className="input" name="brand" enterKeyHint="next" placeholder="e.g. GreenLeaf" value={f.brand} onChange={set('brand')} /></label>}
        <label className="field"><span>Your message <span className="opt">(optional)</span></span><textarea className="input" name="message" rows={3} placeholder="Tell us briefly what you need — avoid confidential details" value={f.message} onChange={set('message')} /></label>
        <div className={`consent-box${errs.consent ? ' bad' : ''}`}>
          <ConsentChecks value={f} name="consent" onChange={(v) => { setF(v); if (v.consent && errs.consent) setErrs({ ...errs, consent: '' }); }} />
        </div>
        {er('consent')}
        <button type="submit" className="btn btn-primary">Send my query</button>
        <a href={waHref(settings.whatsapp, page.waText)} target="_blank" rel="noopener noreferrer" className="btn btn-wa"><Icon name="whatsapp" />Chat on WhatsApp</a>
        <p className="muted row gap-6" style={{ fontSize: 12, justifyContent: 'center' }}><Icon name="lock" size={14} />Confidential · reply within 1 working day</p>
      </form>
      )}
    </aside>
  );
}

/* Phones: the form sits at the end of a long page, so offer a shortcut near the top. */
function QuickEnquire({ page }) {
  const { settings } = useData();
  const go = () => {
    const el = document.getElementById('enquire');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => el?.querySelector('input[name="name"]')?.focus({ preventScroll: true }), 600);
  };
  return (
    <div className="svc-quick">
      <span className="stack" style={{ gap: 2, minWidth: 0 }}>
        <b className="display">{page.formTitle}</b>
        <span className="muted">Free first call · reply within one working day</span>
      </span>
      <span className="svc-quick-acts">
        <button type="button" className="btn btn-primary btn-sm" onClick={go}>Request a call back</button>
        <a href={waHref(settings.whatsapp, page.waText)} target="_blank" rel="noopener noreferrer" className="btn btn-wa btn-sm" aria-label="WhatsApp"><Icon name="whatsapp" size={16} />WhatsApp</a>
      </span>
    </div>
  );
}

export default function ServiceDetail({ slug: fixedSlug }) {
  const params = useParams();
  const slug = fixedSlug || params.slug;
  const page = SERVICE_DETAILS[slug];
  const { openChat } = useUI();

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
            <QuickEnquire page={page} />
            <img className="service-banner" src={SERVICE_IMAGES[slug] || '/img/brand.svg'} alt="" width="1200" height="630" />
            <div className="stack gap-16" style={{ marginTop: -24 }}>
              <p className="eyebrow">Why it matters</p>
              <h2 className="service-h2">{page.whyTitle}</h2>
              <p className="muted" style={{ fontSize: 17, lineHeight: 1.7 }}>{page.whyText}</p>
              <div className="g3 svc-benefits" style={{ gap: 14 }}>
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
              <h2 className="svc-docs-h" style={{ fontSize: 26, fontWeight: 700 }}>Documents to keep ready</h2>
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
      <div className="svc-cta-band"><CtaBand /></div>
    </>
  );
}
