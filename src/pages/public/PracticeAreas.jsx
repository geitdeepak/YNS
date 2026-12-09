import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon';
import PageHero from '../../components/site/PageHero';
import { CtaBand } from '../../components/site/Footer';
import { PRACTICE_AREAS, SERVICE_PAGES } from '../../data/content';

export default function PracticeAreas() {
  const [q, setQ] = useState('');
  const query = q.trim().toLowerCase();
  const areas = PRACTICE_AREAS.map((a) => ({ ...a, services: a.services.filter((s) => !query || s.toLowerCase().includes(query)) })).filter((a) => a.services.length);
  const total = PRACTICE_AREAS.reduce((n, a) => n + a.services.length, 0);

  return (
    <>
      <PageHero title="Practice areas" crumbs={[['Practice areas']]} lead="Intellectual property, corporate law, litigation and international filing — all under one roof." />
      <section className="overlap" style={{ marginTop: -30 }}>
        <div className="container">
          <div className="float-panel row wrap gap-8" style={{ padding: 16 }}>
            <label className="search-pill" style={{ flex: '1 1 260px' }}>
              <Icon name="search" />
              <span className="sr">Search services</span>
              <input placeholder={`Search ${total}+ services`} value={q} onChange={(e) => setQ(e.target.value)} />
            </label>
            {PRACTICE_AREAS.map((a) => <a key={a.id} href={`#${a.id}`} className="chip" style={{ color: 'var(--ink)' }}>{a.title}</a>)}
          </div>
        </div>
      </section>

      <section className="container" style={{ paddingTop: 40, paddingBottom: 64 }}>
        {areas.length === 0 && (
          <div className="stack gap-12" style={{ padding: '40px 0' }}>
            <p className="muted">No services match “{q}”.</p>
            <Link to="/contact" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>Ask a lawyer instead</Link>
          </div>
        )}
        {areas.map((a) => (
          <section key={a.id} id={a.id} className="area-row">
            <div className="stack gap-10">
              <span style={{ fontSize: 13, color: 'var(--blue)', letterSpacing: '.08em' }}>{a.num}</span>
              <h2 style={{ fontSize: 30, fontWeight: 700 }}>{a.title}</h2>
              <p className="muted" style={{ fontSize: 15, lineHeight: 1.6 }}>{a.intro}</p>
            </div>
            <div className="g2" style={{ gap: 10 }}>
              {a.services.map((s) => (
                <Link key={s} to={SERVICE_PAGES[s] || `/contact?service=${encodeURIComponent(s)}`} className="card row gap-10"
                  style={{ justifyContent: 'space-between', borderRadius: 16, padding: '14px 16px', textDecoration: 'none', color: 'var(--ink)', fontSize: 15, fontWeight: 500 }}>
                  {s}<span style={{ color: 'var(--blue)' }}><Icon name="arrow" size={16} /></span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </section>
      <CtaBand />
    </>
  );
}
