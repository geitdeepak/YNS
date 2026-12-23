import { Link } from 'react-router-dom';
import Icon from '../../components/Icon';
import ChatPanel from '../../components/ChatPanel';
import PageHero from '../../components/site/PageHero';
import { Header } from '../../components/site/Header';
import { CtaBand } from '../../components/site/Footer';
import { FaqList, TeamSection, Testimonials, WhyUs } from './Home';
import { ABOUT_FAQ, FIRM } from '../../data/content';
import { useSeo } from '../../lib/seo';

const VALUE_ICONS = ['shield', 'award', 'users', 'target', 'handshake', 'book'];

export function About() {
  return (
    <>
      <PageHero title={<>A firm built on <em className="serif">clarity &amp; trust</em></>} eyebrow="About Y&S Legal" art="/img/art-justice.svg" crumbs={[['About']]}
        lead="Your partner for expert legal solutions in Delhi NCR — for individuals, start-ups and businesses across India." />

      <section className="section" style={{ paddingTop: 72 }}>
        <div className="container story-grid">
          <div className="stack gap-16 reveal">
            <p className="eyebrow lined">Our story</p>
            <h2 className="h2">Big-firm expertise, with the care of a <em className="serif">personal</em> lawyer</h2>
            <p className="muted" style={{ fontSize: 17, lineHeight: 1.75 }}>{FIRM.about}</p>
            <div className="row wrap gap-24" style={{ marginTop: 8 }}>
              {FIRM.stats.slice(0, 3).map(([n, l]) => (
                <span key={l} className="stack"><b className="serif blue" style={{ fontSize: 40, lineHeight: 1 }}>{n}</b><span className="muted" style={{ fontSize: 13 }}>{l}</span></span>
              ))}
            </div>
          </div>
          <div className="stack gap-20 reveal d1">
            <p className="big-quote">“Good legal advice should leave you calmer than you were before — knowing exactly where you stand and what happens next.”</p>
            <div className="row gap-12">
              <span className="ic-badge"><Icon name="quote" size={22} /></span>
              <span className="stack"><b className="display">The Y&amp;S Legal promise</b><span className="muted" style={{ fontSize: 14 }}>Advocates · Patent &amp; Trademark Attorneys</span></span>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-soft">
        <div className="container stack gap-24">
          <div className="section-head reveal" style={{ marginBottom: 0 }}>
            <div className="stack gap-12"><p className="eyebrow lined">Vision &amp; values</p><h2>What <em className="serif">guides</em> our work</h2></div>
          </div>
          <div className="g4">
            {FIRM.values.map(([h, d], i) => (
              <div key={h} className={`value-card reveal d${i % 4}`}>
                <span className="vnum" aria-hidden="true">0{i + 1}</span>
                <span className="ic-badge"><Icon name={VALUE_ICONS[i % VALUE_ICONS.length]} size={22} /></span>
                <b className="display" style={{ fontSize: 18 }}>{h}</b>
                <span className="muted" style={{ fontSize: 14, lineHeight: 1.6 }}>{d}</span>
              </div>
            ))}
          </div>
          <p className="muted" style={{ fontSize: 15, lineHeight: 1.6 }}>
            Y&amp;S Legal follows the professional standards that apply in India, including those of the{' '}
            <a href="https://www.barcouncilofindia.org/home" target="_blank" rel="noopener noreferrer">Bar Council of India</a> and the{' '}
            <a href="https://www.ipindia.gov.in/" target="_blank" rel="noopener noreferrer">Intellectual Property Office, Government of India</a>.
          </p>
        </div>
      </section>
      <WhyUs />
      <TeamSection />
      <Testimonials />
      <FaqSection eyebrow="About the firm" title={<>Questions about <em className="serif">Y&amp;S Legal</em></>} text="Want to know more? Ask us — the first conversation is free." items={ABOUT_FAQ} />
      <CtaBand />
    </>
  );
}

/* Two-column FAQ block used on About and Contact. */
export function FaqSection({ eyebrow, title, text, items, soft = false, cta = true }) {
  return (
    <section className={`section${soft ? ' section-soft' : ''}`} style={soft ? undefined : { paddingTop: 0 }}>
      <div className="container split">
        <div className="stack gap-16 reveal">
          <p className="eyebrow lined">{eyebrow}</p>
          <h2 className="h2">{title}</h2>
          {text && <p className="muted" style={{ fontSize: 17, lineHeight: 1.7 }}>{text}</p>}
          {cta && <Link to="/contact" className="btn btn-navy" style={{ alignSelf: 'flex-start' }}>Contact us <Icon name="arrow" size={16} /></Link>}
        </div>
        <div className="reveal d1"><FaqList items={items} /></div>
      </div>
    </section>
  );
}

export function Careers() {
  const perks = [
    ['book', 'Learn by doing', 'Work on real trademark, patent, corporate and court matters from your first week.'],
    ['users', 'Small team, real mentors', 'Sit with senior advocates, draft with them and get feedback that helps you grow.'],
    ['target', 'Clear, honest work', 'We value plain language, careful research and doing right by every client.'],
  ];
  const roles = [
    ['Associate Advocate — IP', 'Full time · Ghaziabad / Delhi NCR', 'Trademark & patent prosecution'],
    ['Legal Intern', '1–3 months · On-site or hybrid', 'Law students in 3rd year and above'],
    ['Office & Client Coordinator', 'Full time · Ghaziabad', 'Client communication and filings'],
  ];
  return (
    <>
      <PageHero title={<>Build your career in <em className="serif">law</em> with us</>} eyebrow="Careers" art="/img/art-company.svg" crumbs={[['Careers']]}
        lead="We are always glad to hear from advocates, IP attorneys, law students and support staff who care about clear, honest legal work." />
      <section className="section" style={{ paddingTop: 72 }}>
        <div className="container stack gap-24">
          <div className="section-head reveal" style={{ marginBottom: 0 }}>
            <div className="stack gap-12"><p className="eyebrow lined">Why join us</p><h2>A place to <em className="serif">grow</em></h2></div>
          </div>
          <div className="g3">
            {perks.map(([ic, h, d], i) => (
              <div key={h} className={`perk reveal d${i}`}>
                <span className="ic-badge" style={{ background: '#fff' }}><Icon name={ic} size={22} /></span>
                <b className="display" style={{ fontSize: 19 }}>{h}</b>
                <span className="muted" style={{ fontSize: 15, lineHeight: 1.6 }}>{d}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section section-soft">
        <div className="container stack gap-20" style={{ maxWidth: 960 }}>
          <div className="stack gap-12 reveal"><p className="eyebrow lined">Openings</p><h2 className="h2">Roles we hire for</h2>
            <p className="muted">[Current openings to be confirmed by the firm.] Don’t see your role? Send your CV anyway — we keep every application on file.</p></div>
          {roles.map(([h, m, d]) => (
            <div key={h} className="role-row reveal">
              <span className="stack gap-6">
                <b className="display" style={{ fontSize: 18 }}>{h}</b>
                <span className="muted" style={{ fontSize: 14 }}>{m} · {d}</span>
              </span>
              <Link to={`/contact?service=${encodeURIComponent('Something else')}`} className="btn btn-outline btn-sm">Apply <Icon name="arrow" size={16} /></Link>
            </div>
          ))}
          <Link to="/contact?service=Something%20else" className="btn btn-primary" style={{ alignSelf: 'flex-start', marginTop: 8 }}>Send your CV <Icon name="arrow" size={16} /></Link>
        </div>
      </section>
      <div style={{ height: 96 }} />
      <CtaBand />
    </>
  );
}

/* Full-page assistant (desktop explainer + chat; full screen on mobile). */
export function Assistant() {
  return (
    <section className="dots" style={{ minHeight: '100vh', paddingBottom: 48 }}>
      <Header />
      <div className="container assistant-grid">
        <div className="stack gap-20 assistant-copy">
          <p className="eyebrow light">Assistant &amp; WhatsApp</p>
          <h1 style={{ fontSize: 'clamp(34px, 5vw, 52px)', lineHeight: 1.05, fontWeight: 700 }}>Answers in seconds. A lawyer when you need one.</h1>
          <p style={{ fontSize: 18, lineHeight: 1.6, color: 'rgba(255,255,255,.82)' }}>The assistant understands plain language, suggests the right service, and hands you to a lawyer by call back or WhatsApp.</p>
          <ul className="stack gap-16" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {[['chat', 'Understands plain language', '“Someone copied my brand” becomes trademark infringement.'], ['user', 'Hands over to a lawyer', 'Call back or WhatsApp, with the chat summary attached.'],
              ['shield', 'Safe by design', 'Shows “general information only” and never gives legal advice.']].map(([ic, h, d]) => (
              <li key={h} className="row gap-12" style={{ alignItems: 'flex-start' }}>
                <span style={{ flex: '0 0 36px', height: 36, borderRadius: 999, background: 'rgba(255,255,255,.12)', color: 'var(--sky)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Icon name={ic} /></span>
                <span><b style={{ display: 'block' }}>{h}</b><span style={{ fontSize: 14, color: 'rgba(255,255,255,.78)', lineHeight: 1.5 }}>{d}</span></span>
              </li>
            ))}
          </ul>
        </div>
        <div className="assistant-chat"><ChatPanel /></div>
      </div>
    </section>
  );
}

export function NotFoundPage() {
  useSeo({ title: 'Page not found | Y&S Legal', description: 'The page you are looking for has moved or does not exist.', path: '/404', noindex: true });
  return (
    <>
      <PageHero title={<>This page has <em className="serif">moved</em></>} eyebrow="404 · Page not found" art="/img/art-justice.svg" crumbs={[['404']]} lead="The page you are looking for has moved or does not exist." />
      <section className="container row wrap gap-10" style={{ paddingTop: 48, paddingBottom: 96 }}>
        <Link to="/" className="btn btn-navy">Go to home</Link>
        <Link to="/practice-areas" className="btn btn-outline">Browse services</Link>
      </section>
    </>
  );
}
