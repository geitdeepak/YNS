import { useState } from 'react';
import { Link, Navigate, NavLink, useParams } from 'react-router-dom';
import PageHero from '../../components/site/PageHero';
import { useData } from '../../state/DataContext';
import { useUI } from '../../state/UIContext';
import { isEmail, isPhone } from '../../lib/utils';

const TABS = [['privacy', 'Privacy Notice'], ['cookies', 'Cookie Policy'], ['terms', 'Terms of Use'], ['disclaimer', 'Disclaimer'], ['rights', 'Your data rights']];
const Updated = () => <p className="note">Last updated: [date] · Draft for review by Y&amp;S Legal</p>;

function Privacy({ s }) {
  return (
    <>
      <h2>Who we are</h2>
      <p>Y&amp;S Legal is the Data Fiduciary for personal data collected through this website. Address: {s.address}. Email: {s.email}.</p>
      <h2>What we collect</h2>
      <ul><li>Name, phone number and email you give us in a form, chat or WhatsApp</li><li>The service you are interested in and your message</li><li>Booking details for consultations</li><li>Cookies and usage data, only with your consent (see Cookie Policy)</li><li>Anonymous visit counts by country, city and page. Location is approximate and comes from our hosting provider; we do not store your IP address or anything that identifies you</li></ul>
      <h2>Why we use it</h2>
      <ul><li>To reply to your query and arrange a consultation</li><li>To send newsletters, only if you separately opt in</li><li>To meet legal and professional obligations</li></ul>
      <h2>Sharing</h2>
      <p>We do not sell personal data. We share it only with service providers who host this website, send emails or run WhatsApp messaging for us, under contract, or when the law requires.</p>
      <h2>How long we keep it</h2>
      <p>Enquiries that do not become matters are deleted after [N months]. Client records are kept as the law and professional rules require.</p>
      <h2>Your rights under the DPDP Act, 2023</h2>
      <ul><li>Get a summary of the personal data we hold about you</li><li>Correct, complete or update it</li><li>Ask us to erase it</li><li>Withdraw consent at any time, as easily as you gave it</li><li>Raise a grievance, and nominate someone to act for you</li></ul>
      <p><Link to="/legal/rights">Use the data rights form →</Link></p>
      <h2>Grievance Officer</h2>
      <p>[Name], Grievance Officer, Y&amp;S Legal · [email] · We reply within [N] days. If you are not satisfied, you may complain to the Data Protection Board of India.</p>
      <h2>Children</h2>
      <p>This website is not meant for people under 18. We do not knowingly collect their data without verifiable consent of a parent or guardian.</p>
    </>
  );
}

function Cookies() {
  const { setCookieModal } = useUI();
  return (
    <>
      <p>Cookies are small files stored in your browser. We only set non-essential cookies after you agree, and you can change your choice any time.</p>
      <div className="table-wrap">
        <table className="table" style={{ fontSize: 15, minWidth: 560 }}>
          <thead><tr><th>Type</th><th>What it does</th><th>Status</th><th>Kept for</th></tr></thead>
          <tbody>
            {[['Essential', 'Keep the site secure, remember your cookie choice', 'Always on', 'Session / [N] months'], ['Preferences', 'Remember your language', 'With consent', '[N] months'],
              ['Analytics', 'Count visits and see which pages help', 'With consent', '[N] months'], ['Marketing', 'Not used', '—', '—']].map(([a, b, c, d]) => (
              <tr key={a}><td style={{ fontWeight: 700 }}>{a}</td><td className="muted">{b}</td><td>{c}</td><td className="muted">{d}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <button type="button" className="btn btn-navy" style={{ alignSelf: 'flex-start' }} onClick={() => setCookieModal(true)}>Change cookie settings</button>
    </>
  );
}

function Terms() {
  return (
    <>
      <h2>Using this website</h2>
      <p>Content on this website is general information about the law. It is not legal advice and does not create a lawyer–client relationship.</p>
      <h2>Intellectual property</h2>
      <p>Text, design and logos on this website belong to Y&amp;S Legal. Please do not copy them without permission.</p>
      <h2>Links and translations</h2>
      <p>Pages translated by Google Translate are provided for convenience. If any translation differs, the English version applies.</p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws of India. Courts at [Delhi] have jurisdiction.</p>
    </>
  );
}

function Disclaimer() {
  const [agreed, setAgreed] = useState(() => localStorage.getItem('yns-disclaimer') === 'yes');
  return (
    <>
      <p>As per the rules of the Bar Council of India, advocates may not solicit work or advertise. By using this website you confirm that:</p>
      <ul><li>you are seeking information about Y&amp;S Legal of your own accord</li><li>no one from the firm has solicited or advertised to you</li><li>nothing on this website is legal advice</li><li>sending us a message does not create a lawyer–client relationship</li></ul>
      {agreed
        ? <p className="success-box" style={{ alignSelf: 'flex-start' }}>Thank you. You have agreed to this disclaimer.</p>
        : <button type="button" className="btn btn-navy" style={{ alignSelf: 'flex-start' }} onClick={() => { localStorage.setItem('yns-disclaimer', 'yes'); setAgreed(true); }}>I agree</button>}
    </>
  );
}

function Rights() {
  const { addLead } = useData();
  const empty = { kind: 'Get a summary of my data', name: '', contact: '', details: '' };
  const [f, setF] = useState(empty);
  const [err, setErr] = useState('');
  const [sent, setSent] = useState(false);
  const submit = (e) => {
    e.preventDefault();
    if (!f.name.trim()) return setErr('Please enter your full name.');
    if (!isEmail(f.contact) && !isPhone(f.contact)) return setErr('Please enter the email or phone you used with us.');
    addLead({ n: f.name.trim(), e: isEmail(f.contact) ? f.contact : '', p: isPhone(f.contact) ? f.contact : '', s: 'DPDP request', src: 'Data rights form', m: `${f.kind}. ${f.details}`.trim() });
    setSent(true); setErr(''); setF(empty);
  };
  return (
    <>
      <p>Use this form to exercise your rights under the Digital Personal Data Protection Act, 2023. We will verify your identity and reply within [N] days.</p>
      {sent && <div className="success-box" role="status">Your request has been received. We will verify your identity and reply within [N] days.</div>}
      <form className="card stack gap-12" style={{ padding: 24 }} onSubmit={submit} noValidate>
        <label className="field"><span>What would you like to do?</span>
          <select className="input" value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value })}>
            {['Get a summary of my data', 'Correct or update my data', 'Erase my data', 'Withdraw my consent', 'Nominate someone to act for me', 'Raise a grievance'].map((o) => <option key={o}>{o}</option>)}
          </select>
        </label>
        <div className="grid-form-2">
          <label className="field"><span>Full name</span><input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
          <label className="field"><span>Email or phone used with us</span><input className="input" value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} /></label>
        </div>
        <label className="field"><span>Details</span><textarea className="input" rows={4} value={f.details} onChange={(e) => setF({ ...f, details: e.target.value })} /></label>
        {err && <p className="error-text" role="alert">{err}</p>}
        <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>Submit request</button>
      </form>
    </>
  );
}

export default function Legal() {
  const { tab } = useParams();
  const { settings } = useData();
  const current = TABS.find(([k]) => k === tab);
  if (!current) return <Navigate to="/legal/privacy" replace />;

  return (
    <>
      <PageHero title={<>Privacy, cookies &amp; <em className="serif">legal</em></>} eyebrow="Your data, your rights" art="/img/art-copyright.svg" crumbs={[['Legal']]} lead="How we handle your personal data under the DPDP Act, 2023, how we use cookies, and the terms of using this website." />
      <section className="container" style={{ paddingTop: 56, paddingBottom: 96 }}>
        <div className="row wrap" style={{ gap: 40, alignItems: 'flex-start' }}>
          <nav aria-label="Legal pages" className="side-nav" style={{ flex: '1 1 240px', maxWidth: 280 }}>
            {TABS.map(([k, l]) => <NavLink key={k} to={`/legal/${k}`}>{l}</NavLink>)}
          </nav>
          <article className="prose" style={{ flex: '999 1 560px', minWidth: 0, maxWidth: 820 }}>
            <h1 style={{ fontSize: 'clamp(30px, 5vw, 40px)', fontWeight: 700 }}>{current[1]}</h1>
            {tab !== 'rights' && <Updated />}
            {tab === 'privacy' && <Privacy s={settings} />}
            {tab === 'cookies' && <Cookies />}
            {tab === 'terms' && <Terms />}
            {tab === 'disclaimer' && <Disclaimer />}
            {tab === 'rights' && <Rights />}
          </article>
        </div>
      </section>
    </>
  );
}
