import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon';
import { Header } from '../../components/site/Header';
import { CtaBand } from '../../components/site/Footer';
import { useUI } from '../../state/UIContext';
import { useData } from '../../state/DataContext';
import { FIRM, HOME_FAQ, HOME_PRACTICE_CARDS, PRACTICE_AREAS, TEAM, TESTIMONIALS } from '../../data/content';
import { coverFor, formatDate, readingTime } from '../../lib/utils';

export function TrustRow() {
  const { t, noTr } = useUI();
  return (
    <div translate={noTr.translate} className={`trust ${noTr.className || ''}`}>
      <span><Icon name="shield" />{t.trustConfidential}</span>
      <span><Icon name="clock" />{t.trustReply}</span>
      <span><Icon name="user" />{t.trustLawyer}</span>
    </div>
  );
}

/* Puts the last word of an English heading in the italic serif accent. */
export function Accent({ text, lang }) {
  if (lang !== 'en') return text;
  const i = text.trimEnd().lastIndexOf(' ');
  if (i < 0) return text;
  return <>{text.slice(0, i + 1)}<em className="serif">{text.slice(i + 1)}</em></>;
}


export function FaqList({ items }) {
  return (
    <div className="faq-list">
      {items.map(([q, a], i) => (
        <details key={q} className="faq-item" open={i === 0}>
          <summary>{q}<span className="pm" aria-hidden="true"><Icon name="plus" size={16} /></span></summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}

export default function Home() {
  const { t, openChat, noTr, lang } = useUI();
  const { publications } = useData();
  const [q, setQ] = useState('');
  const latest = publications.filter((p) => p.status === 'Published').sort((a, b) => b.date.localeCompare(a.date));
  const [featured, ...rest] = latest;

  return (
    <>
      <section className="dots hero-section">
        <span className="hero-glow" aria-hidden="true" />
        <Header />
        <div className="container hero">
          <div className="stack gap-24">
            <span translate={noTr.translate} className={`kicker ${noTr.className || ''}`}>{t.heroKicker}</span>
            <h1 {...noTr}><Accent text={t.heroTitle} lang={lang} /></h1>
            <p translate={noTr.translate} className={`hero-lead ${noTr.className || ''}`}>{t.heroLead}</p>
            <form translate={noTr.translate} className={`hero-search ${noTr.className || ''}`} onSubmit={(e) => { e.preventDefault(); if (q.trim()) { openChat(q.trim()); setQ(''); } }}>
              <span className="ic"><Icon name="search" size={20} /></span>
              <label htmlFor="hq" className="sr">Describe your problem</label>
              <input id="hq" placeholder={t.heroPlaceholder} value={q} onChange={(e) => setQ(e.target.value)} />
              <button type="submit" className="btn btn-primary">{t.findHelp}</button>
            </form>
            <div className="row wrap gap-8 popular">
              <span style={{ fontSize: 13, color: 'rgba(255,255,255,.7)' }}>{t.popular}</span>
              <Link to="/practice-areas/trademark-registration">Register a trademark</Link>
              <Link to="/practice-areas/patent">File a patent</Link>
              <Link to="/practice-areas/company-registration">Start a company</Link>
              <Link to="/practice-areas/contracts">Contract review</Link>
            </div>
            <TrustRow />
            <button type="button" className="hero-ask-card" onClick={() => openChat()}>
              <span className="avatar" style={{ width: 40, height: 40, flexBasis: 40 }}><Icon name="chat" size={20} /></span>
              <span className="grow stack" style={{ textAlign: 'left' }}>
                <b className="display">Ask our assistant</b>
                <span className="muted" style={{ fontSize: 13 }}>Answers in seconds · lawyer on request</span>
              </span>
              <Icon name="arrow" />
            </button>
          </div>
          {/* Decorative illustration (original SVG). The assistant opens from "Ask us" / the search box instead. */}
          <div className="hero-art" aria-hidden="true">
            <img src="/img/hero-art.svg" alt="" width="600" height="600" />
          </div>
        </div>
      </section>

      <section className="overlap">
        <div className="container">
          <div className="stats-band">
            {FIRM.stats.map(([n, l]) => (
              <div key={l} className="reveal"><span className="stat-num">{n}</span><span className="muted" style={{ fontSize: 14 }}>{l}</span></div>
            ))}
          </div>
        </div>
      </section>

      <div className="marquee" aria-hidden="true" style={{ marginTop: 56 }}>
        <div className="marquee-track">
          {[0, 1].map((k) => PRACTICE_AREAS.flatMap((a) => a.services).slice(0, 16).map((s) => <span key={`${k}-${s}`}>{s}</span>))}
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="section-head reveal">
            <div className="stack gap-12"><p className="eyebrow lined">Practice areas</p><h2>One firm for your IP, your company and your <em className="serif">disputes</em></h2></div>
            <Link to="/practice-areas" className="link-arrow">All services <Icon name="arrow" size={16} /></Link>
          </div>
          <div className="g4">
            <Link to="/practice-areas/trademark-registration" className="practice-feature dots reveal">
              <img className="feature-art" src="/img/art-trademark.svg" alt="" aria-hidden="true" />
              <div className="stack gap-12">
                <p className="eyebrow light">Most requested</p>
                <span className="display" style={{ fontSize: 34, fontWeight: 700, lineHeight: 1.1 }}>Trademark registration</span>
                <span style={{ fontSize: 16, lineHeight: 1.6, color: 'rgba(255,255,255,.82)' }}>Search, filing and follow-up until your brand is registered, by an attorney who knows the Registry.</span>
              </div>
              <ul className="check-list">
                {['Trademark search', 'Filing & objections', 'Oppositions', 'Renewals'].map((s) => <li key={s}><span style={{ color: 'var(--sky)' }}><Icon name="check" size={16} stroke={2.2} /></span>{s}</li>)}
              </ul>
              <span className="btn btn-white btn-sm" style={{ alignSelf: 'flex-start' }}>Explore service <Icon name="arrow" size={16} /></span>
            </Link>
            {HOME_PRACTICE_CARDS.map((c, i) => (
              <Link key={c.n} to={c.to || '/practice-areas'} className={`card practice-card reveal d${i % 3}`}>
                <span className="card-num" aria-hidden="true">{c.n}</span>
                <span className="ic-badge"><Icon name={c.icon || 'doc'} size={22} /></span>
                <span className="display" style={{ fontWeight: 700, fontSize: 20 }}>{c.t}</span>
                <span className="muted" style={{ fontSize: 14, lineHeight: 1.55 }}>{c.d}</span>
                <span className="link-arrow" style={{ marginTop: 'auto', fontSize: 14, fontWeight: 600 }}>Learn more <Icon name="arrow" size={15} /></span>
              </Link>
            ))}
            <button type="button" className="bento-cta reveal" onClick={() => openChat()}>
              <span className="row gap-16">
                <span className="ic-badge" style={{ background: 'var(--navy)', color: '#fff' }}><Icon name="chat" size={22} /></span>
                <span className="stack gap-6">
                  <b className="display" style={{ fontSize: 20 }}>Not sure which service you need?</b>
                  <span className="muted" style={{ fontSize: 14 }}>Describe the problem in your own words and our assistant points you to the right lawyer.</span>
                </span>
              </span>
              <span className="btn btn-navy btn-sm">Ask our assistant <Icon name="arrow" size={16} /></span>
            </button>
          </div>
        </div>
      </section>

      <section className="container">
        <div className="steps-dark">
          <div className="section-head reveal">
            <div className="stack gap-12"><p className="eyebrow light lined">How it works</p><h2>From first message to <em className="serif">solved</em>, in four steps</h2></div>
            <Link to="/contact" className="btn btn-sky btn-sm">Start now <Icon name="arrow" size={16} /></Link>
          </div>
          <ol className="steps-grid">
            {[['Tell us what happened', 'Search, chat with our assistant or send a query in plain words.'], ['Talk to a lawyer', 'An advocate calls you back within one working day.'],
              ['Get a clear plan', 'You know the steps, the documents and the timeline.'], ['We handle it', 'We file, follow up and keep you updated at every stage.']].map(([h, d], i) => (
              <li key={h} className={`reveal d${i % 4}`}>
                <span className="big-num">0{i + 1}</span>
                <b>{h}</b>
                <span>{d}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <WhyUs />
      <TeamSection />
      <Testimonials />
      <section className="container" style={{ paddingBottom: 24 }}>
        <Link to="/international-clients" className="us-band reveal">
          <span className="stack gap-8">
            <span className="eyebrow light lined">For US &amp; international clients</span>
            <b className="display" style={{ fontSize: 'clamp(22px, 3vw, 30px)', lineHeight: 1.2 }}>Selling, manufacturing or hiring in India? <em className="serif">Protect your brand there too.</em></b>
            <span style={{ color: 'rgba(255,255,255,.78)', fontSize: 15 }}>Trademark & patent filing in India, PCT national phase, Indian subsidiaries and contracts — handled remotely.</span>
          </span>
          <span className="btn btn-sky">How we help US companies <Icon name="arrow" size={16} /></span>
        </Link>
      </section>

      <section className="section section-soft">
        <div className="container">
          <div className="section-head reveal">
            <div className="stack gap-12"><p className="eyebrow lined">Insights</p><h2>Articles, newsletters and legal <em className="serif">news</em></h2></div>
            <Link to="/blogs" className="link-arrow">All blogs <Icon name="arrow" size={16} /></Link>
          </div>
          {featured && (
            <div className="insights reveal">
              <Link to={`/blogs/${featured.id}`} className="pub-card">
                <div className="cover" style={{ height: 260, backgroundImage: `url(${coverFor(featured)})` }} />
                <div className="stack gap-10" style={{ padding: 26 }}>
                  <span className="badge" style={{ alignSelf: 'flex-start', background: 'var(--navy)', color: '#fff' }}>{featured.type}</span>
                  <span className="display" style={{ fontSize: 26, fontWeight: 700, lineHeight: 1.25 }}>{featured.title}</span>
                  <span className="muted" style={{ fontSize: 14 }}>{[featured.date && formatDate(featured.date), `${readingTime(featured.body)} min read`].filter(Boolean).join(' · ')}</span>
                </div>
              </Link>
              <div className="stack gap-12">
                {rest.slice(0, 3).map((p) => (
                  <Link key={p.id} to={`/blogs/${p.id}`} className="pub-row">
                    <span className="pub-thumb" style={{ backgroundImage: `url(${coverFor(p)})` }} />
                    <span className="stack gap-6">
                      <span className="eyebrow" style={{ fontSize: 12, letterSpacing: '.06em' }}>{p.type}</span>
                      <span className="display" style={{ fontWeight: 700, fontSize: 17, lineHeight: 1.3 }}>{p.title}</span>
                      {p.date && <span className="muted" style={{ fontSize: 13 }}>{formatDate(p.date)}</span>}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container split">
          <div className="stack gap-16 reveal">
            <p className="eyebrow lined">Questions</p>
            <h2 className="h2">Good to know <em className="serif">before</em> you call</h2>
            <p className="muted" style={{ fontSize: 17, lineHeight: 1.7 }}>Still unsure? Ask our assistant or call us — the first conversation is free.</p>
            <div className="row wrap gap-10">
              <button type="button" className="btn btn-navy" onClick={() => openChat()}><Icon name="chat" size={18} />Ask our assistant</button>
              <Link to="/contact" className="btn btn-outline">Contact us</Link>
            </div>
          </div>
          <div className="reveal d1"><FaqList items={HOME_FAQ} /></div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}

export function WhyUs({ onAbout = false }) {
  const feats = [
    ['user', 'A lawyer, not a call centre', 'Every call is with an advocate who knows your matter.'],
    ['book', 'Plain language', 'We explain your options so you can decide with confidence.'],
    ['language', 'English & हिन्दी', 'Advice in the language you are most comfortable in.'],
    ['clock', 'Updates without chasing', 'You hear from us at every stage, before you have to ask.'],
  ];
  return (
    <section className={`section${onAbout ? ' why-on-about' : ''}`}>
      <div className="container split" style={{ alignItems: 'center' }}>
        <div className="why-art reveal" aria-hidden="true">
          <img src="/img/art-justice.svg" alt="" width="800" height="710" loading="lazy" />
          <span className="float-chip" style={{ left: 18, top: 20 }}><span style={{ color: 'var(--ok)' }}><Icon name="shield" size={18} /></span>Confidential, always</span>
          <span className="float-chip" style={{ right: 18, bottom: 22 }}><span style={{ color: 'var(--blue)' }}><Icon name="clock" size={18} /></span>Reply in 1 working day</span>
        </div>
        <div className="stack gap-16 reveal d1">
          <p className="eyebrow lined">Why Y&amp;S Legal</p>
          <h2 className="h2">Clear advice. No jargon. <em className="serif">No surprises.</em></h2>
          <p className="muted why-text" style={{ fontSize: 17, lineHeight: 1.7 }}>{FIRM.about}</p>
          <ul className="feat-list">
            {feats.map(([ic, h, d]) => (
              <li key={h}><span className="ic-badge"><Icon name={ic} size={22} /></span><span><b>{h}</b><span className="muted" style={{ fontSize: 14, lineHeight: 1.55 }}>{d}</span></span></li>
            ))}
          </ul>
          {!onAbout && <Link to="/about" className="btn btn-navy" style={{ alignSelf: 'flex-start' }}>About the firm <Icon name="arrow" size={16} /></Link>}
        </div>
      </div>
    </section>
  );
}

export function TeamSection({ onAbout = false }) {
  const { settings } = useData();
  const team = (settings.team?.length ? settings.team : TEAM).filter((m) => m.name?.trim());
  return (
    <section className="section" id="team" style={{ paddingTop: 0 }}>
      <div className="container">
        <div className="section-head">
          <div className="stack gap-12"><p className="eyebrow lined">Our people</p><h2>Meet our legal <em className="serif">team</em></h2></div>
          {!onAbout && <Link to="/about#team" className="link-arrow">About our team <Icon name="arrow" size={16} /></Link>}
        </div>
        <div className="team-grid">
          {team.map((m, i) => (
            <div key={m.name} className={`team-card reveal d${i % 2}`}>
              {m.photo
                ? <img className="team-photo" src={m.photo} alt={m.name} loading="lazy" />
                : <div className="team-photo" aria-hidden="true">{m.name.replace(/^(Advocate|Adv\.|Ms\.|Mr\.)\s+/, '').split(' ').map((w) => w[0]).join('').slice(0, 2)}</div>}
              <div className="stack gap-6">
                <b className="display" style={{ fontSize: 19 }}>{m.name}</b>
                <span style={{ fontSize: 13, color: 'var(--blue)', fontWeight: 600 }}>{m.role}</span>
                <span className="muted" style={{ fontSize: 14, lineHeight: 1.6 }}>{m.bio}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Testimonials() {
  return (
    <section className="section" style={{ paddingTop: 0 }}>
      <div className="container">
        <div className="section-head reveal">
          <div className="stack gap-12"><p className="eyebrow lined">Client voices</p><h2>What our clients <em className="serif">say</em> about us</h2></div>
        </div>
        <div className="testi-grid">
          {TESTIMONIALS.map((t, i) => (
            <figure key={t.name} className={`testi-card reveal d${i % 2}`}>
              <span className="testi-mark" aria-hidden="true"><Icon name="quote" size={28} /></span>
              <blockquote>{t.quote}</blockquote>
              <figcaption className="row gap-12">
                <span className="testi-avatar" aria-hidden="true">{t.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>
                <span className="stack"><b className="display">{t.name}</b><span className="muted" style={{ fontSize: 13 }}>{t.topic}</span></span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
