import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon';
import PageHero from '../../components/site/PageHero';
import { CtaBand } from '../../components/site/Footer';
import { PRACTICE_AREAS, SERVICE_PAGES } from '../../data/content';

const SHORT = { ip: 'IP', corp: 'Corporate', biz: 'Business', lit: 'Disputes' };

export default function PracticeAreas() {
  const [q, setQ] = useState('');
  const [tab, setTab] = useState('all');
  const query = q.trim().toLowerCase();
  const areas = PRACTICE_AREAS
    .filter((a) => tab === 'all' || a.id === tab)
    .map((a) => ({ ...a, services: a.services.filter((s) => !query || s.toLowerCase().includes(query)) }))
    .filter((a) => a.services.length);
  const total = PRACTICE_AREAS.reduce((n, a) => n + a.services.length, 0);

  return (
    <>
      <PageHero
        title={<>Every legal need, <em className="serif">one trusted firm</em></>}
        eyebrow="Practice areas"
        art="/img/art-brand.svg"
        crumbs={[['Practice areas']]}
        lead="Intellectual property, corporate law, litigation and international filing — all under one roof."
      >
        <div className="row wrap gap-24" style={{ marginTop: 8 }}>
          {[[`${total}+`, 'services'], [PRACTICE_AREAS.length, 'practice areas'], ['15+', 'years of experience']].map(([n, l]) => (
            <span key={l} className="stack"><b className="serif" style={{ fontSize: 34, lineHeight: 1 }}>{n}</b><span style={{ fontSize: 13, color: 'rgba(255,255,255,.75)' }}>{l}</span></span>
          ))}
        </div>
      </PageHero>

      <section className="overlap" style={{ marginTop: -56 }}>
        <div className="container">
          <div className="float-panel stack gap-12" style={{ padding: 16 }}>
            <label className="search-pill">
              <Icon name="search" />
              <span className="sr">Search services</span>
              <input placeholder={`Search ${total}+ services — e.g. “trademark”, “LLP”, “ISO”`} value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
            <div className="tabs-bar" role="tablist" aria-label="Filter by area">
              <button type="button" role="tab" aria-selected={tab === 'all'} className={`tab${tab === 'all' ? ' active' : ''}`} onClick={() => setTab('all')}>
                All services <span className="cnt">{total}</span>
              </button>
              {PRACTICE_AREAS.map((a) => (
                <button key={a.id} type="button" role="tab" aria-selected={tab === a.id} className={`tab${tab === a.id ? ' active' : ''}`} onClick={() => setTab(a.id)}>
                  <Icon name={a.icon} size={16} />{SHORT[a.id] || a.title} <span className="cnt">{a.services.length}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container" style={{ paddingTop: 40, paddingBottom: 96 }}>
        {areas.length === 0 && (
          <div className="stack gap-12" style={{ padding: '40px 0' }}>
            <p className="muted">No services match “{q}”.</p>
            <Link to="/contact" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>Ask a lawyer instead</Link>
          </div>
        )}
        {areas.map((a) => (
          <section key={a.id} id={a.id} className="area-card reveal">
            <div className="stack gap-12">
              <span className="area-num" aria-hidden="true">{a.num.split(' /')[0]}</span>
              <span className="ic-badge"><Icon name={a.icon} size={24} /></span>
              <h2 style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.15 }}>{a.title}</h2>
              <p className="muted" style={{ fontSize: 15, lineHeight: 1.65 }}>{a.intro}</p>
              <span className="muted" style={{ fontSize: 13 }}>{a.services.length} service{a.services.length === 1 ? '' : 's'}</span>
            </div>
            <div className="svc-grid">
              {a.services.map((s) => (
                <Link key={s} to={SERVICE_PAGES[s] || `/contact?service=${encodeURIComponent(s)}`} className={`svc-link${SERVICE_PAGES[s] ? ' has-page' : ''}`}>
                  {s}<span className="go"><Icon name="arrow" size={16} /></span>
                </Link>
              ))}
            </div>
          </section>
        ))}
        <p className="muted row gap-8" style={{ fontSize: 13, marginTop: 20 }}>
          <span style={{ width: 7, height: 7, borderRadius: 999, background: 'var(--sky)', display: 'inline-block' }} /> Detailed guide available · other services open a quick enquiry
        </p>
      </section>
      <CtaBand />
    </>
  );
}
