import { Link } from 'react-router-dom';
import Icon from '../../components/Icon';
import PageHero from '../../components/site/PageHero';
import { CtaBand } from '../../components/site/Footer';
import { FaqList } from './Home';
import { FIRM, INTL_FAQ, INTL_SERVICES } from '../../data/content';

/* Landing page for US and other international clients (main SEO target: "Indian trademark / patent / company lawyer for US businesses"). */
export default function International() {
  return (
    <>
      <PageHero
        title={<>Indian legal counsel for <em className="serif">US &amp; global</em> businesses</>}
        eyebrow="For US & international clients"
        art="/img/art-brand.svg"
        crumbs={[['International clients']]}
        lead="Protect your brand and inventions in India and set up your Indian business — with an India-based firm of advocates and patent & trademark attorneys that works with you by email and video call."
      >
        <div className="row wrap gap-10 intl-hero-btns" style={{ marginTop: 8 }}>
          <Link to="/contact?service=Trademark" className="btn btn-sky">Talk to an Indian lawyer <Icon name="arrow" size={16} /></Link>
          <a href="#services" className="btn btn-ghost-light">See services</a>
        </div>
      </PageHero>

      <section className="section" style={{ paddingTop: 72 }}>
        <div className="container story-grid">
          <div className="stack gap-16 reveal">
            <p className="eyebrow lined">Why it matters</p>
            <h2 className="h2">Your US rights stop at the <em className="serif">border</em></h2>
            <p className="muted" style={{ fontSize: 17, lineHeight: 1.75 }}>
              Trademarks, patents and designs are territorial. If you sell, manufacture, license or outsource in India, your brand and technology need
              protection under Indian law — and contracts with Indian partners need to be enforceable in India.
            </p>
            <p className="muted" style={{ fontSize: 17, lineHeight: 1.75 }}>
              We handle the Indian side end to end and explain each step in plain English, so you always know where your matter stands.
            </p>
          </div>
          <div className="g2 reveal d1 intl-stats" style={{ gap: 14 }}>
            {[[FIRM.stats[0][0], FIRM.stats[0][1]], [FIRM.stats[1][0], FIRM.stats[1][1]], [FIRM.stats[2][0], FIRM.stats[2][1]], ['1 day', 'Reply time on working days']].map(([n, l]) => (
              <div key={l} className="value-card" style={{ gap: 4 }}>
                <b className="serif blue" style={{ fontSize: 40, lineHeight: 1 }}>{n}</b>
                <span className="muted" style={{ fontSize: 14 }}>{l}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-soft intl-services" id="services">
        <div className="container">
          <div className="section-head reveal">
            <div className="stack gap-12"><p className="eyebrow lined">How we help</p><h2>India legal services for <em className="serif">foreign</em> companies</h2></div>
          </div>
          <div className="g3">
            {INTL_SERVICES.map((s, i) => (
              <Link key={s.t} to={s.to} className={`card practice-card intl-card reveal d${i % 3}`} style={{ padding: 26 }}>
                <span className="ic-badge"><Icon name={s.icon} size={22} /></span>
                <h3 style={{ fontSize: 19, fontWeight: 700 }}>{s.t}</h3>
                <span className="muted" style={{ fontSize: 14, lineHeight: 1.6 }}>{s.d}</span>
                <span className="link-arrow" style={{ marginTop: 'auto', fontSize: 14 }}>Learn more <Icon name="arrow" size={15} /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container intl-steps" style={{ paddingTop: 96 }}>
        <div className="steps-dark">
          <div className="section-head reveal">
            <div className="stack gap-12"><p className="eyebrow light lined">Working together</p><h2>Simple, from <em className="serif">anywhere</em></h2></div>
          </div>
          <ol className="steps-grid">
            {[['Send your brief', 'Email, the contact form or WhatsApp — tell us what you need protected or set up.'], ['Video call', 'A lawyer explains the Indian process, timeline and documents.'],
              ['Written quote', 'Scope and fees agreed in writing before any work starts.'], ['We file & update', 'We file in India and report every step until it is done.']].map(([h, d], i) => (
              <li key={h} className={`reveal d${i % 4}`}><span className="big-num">0{i + 1}</span><b>{h}</b><span>{d}</span></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section">
        <div className="container split">
          <div className="stack gap-16 reveal">
            <p className="eyebrow lined">FAQ</p>
            <h2 className="h2">Questions from <em className="serif">US clients</em></h2>
            <p className="muted" style={{ fontSize: 17, lineHeight: 1.7 }}>General information only — every matter is different. Ask us about yours.</p>
            <Link to="/contact" className="btn btn-navy" style={{ alignSelf: 'flex-start' }}>Ask a question <Icon name="arrow" size={16} /></Link>
          </div>
          <div className="reveal d1"><FaqList items={INTL_FAQ} /></div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
