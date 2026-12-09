import { Link } from 'react-router-dom';
import Icon from '../../components/Icon';
import ChatPanel from '../../components/ChatPanel';
import PageHero from '../../components/site/PageHero';
import { Header } from '../../components/site/Header';
import { CtaBand } from '../../components/site/Footer';
import { TeamSection, WhyUs } from './Home';
import { FIRM } from '../../data/content';

export function About() {
  return (
    <>
      <PageHero title="About Y&S Legal" crumbs={[['About']]} lead="Your partner for expert legal solutions in Delhi NCR — for individuals, start-ups and businesses across India." />
      <WhyUs />
      <section className="section section-soft">
        <div className="container stack gap-24">
          <div className="stack gap-12"><p className="eyebrow">Vision &amp; values</p><h2 className="h2">What guides our work</h2></div>
          <div className="g4">
            {FIRM.values.map(([h, d]) => (
              <div key={h} className="feature-tile" style={{ background: '#fff' }}><b className="display" style={{ fontSize: 18 }}>{h}</b><span className="muted" style={{ fontSize: 14, lineHeight: 1.55 }}>{d}</span></div>
            ))}
          </div>
          <p className="muted" style={{ fontSize: 15, lineHeight: 1.6 }}>
            Y&amp;S Legal follows the professional standards that apply in India, including those of the{' '}
            <a href="https://www.barcouncilofindia.org/home" target="_blank" rel="noopener noreferrer">Bar Council of India</a> and the{' '}
            <a href="https://www.ipindia.gov.in/" target="_blank" rel="noopener noreferrer">Intellectual Property Office, Government of India</a>.
          </p>
        </div>
      </section>
      <TeamSection />
      <CtaBand />
    </>
  );
}

export function Careers() {
  return (
    <>
      <PageHero title="Careers" crumbs={[['Careers']]} lead="We are always glad to hear from advocates, IP attorneys, law students and support staff who care about clear, honest legal work." />
      <section className="container stack gap-16" style={{ paddingTop: 56, paddingBottom: 64, maxWidth: 860 }}>
        <h2 style={{ fontSize: 28 }}>Open roles</h2>
        <p className="muted">[List of current openings, to be supplied by the firm.]</p>
        <h2 style={{ fontSize: 28 }}>Internships</h2>
        <p className="muted">[Internship details and application window.]</p>
        <Link to="/contact?service=Something%20else" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>Send your CV <Icon name="arrow" size={16} /></Link>
      </section>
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
  return (
    <>
      <PageHero title="Page not found" crumbs={[['404']]} lead="The page you are looking for has moved or does not exist." />
      <section className="container row wrap gap-10" style={{ paddingTop: 48, paddingBottom: 96 }}>
        <Link to="/" className="btn btn-navy">Go to home</Link>
        <Link to="/practice-areas" className="btn btn-outline">Browse services</Link>
      </section>
    </>
  );
}
