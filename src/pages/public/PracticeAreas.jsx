import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon';
import PageHero from '../../components/site/PageHero';
import { CtaBand } from '../../components/site/Footer';
import { PRACTICE_AREAS, SERVICE_PAGES } from '../../data/content';

const SHORT = { ip: 'IP', corp: 'Corporate', biz: 'Business', lit: 'Disputes' };

// Infographic for each area: an illustration, the usual path a matter takes, and quick highlights.
const AREA_INFO = {
  ip: { art: '/img/art-patent.svg', steps: ['Search', 'File', 'Examination', 'Registered'], tags: [['globe', 'India + international (PCT)'], ['shield', 'Oppositions & renewals tracked']] },
  corp: { art: '/img/art-company.svg', steps: ['Pick structure', 'Documents', 'File with MCA', 'Certificate'], tags: [['building', 'OPC, LLP, Pvt Ltd & more'], ['award', 'ISO, FSSAI, MSME, ISI']] },
  biz: { art: '/img/art-contract.svg', steps: ['Review', 'Draft', 'Negotiate', 'Sign'], tags: [['sign', 'Contracts in plain language'], ['briefcase', 'Licences & compliance']] },
  lit: { art: '/img/art-justice.svg', steps: ['Assess', 'Notice', 'Hearings', 'Resolution'], tags: [['scale', 'Civil, criminal & consumer'], ['handshake', 'Mediation & ADR first']] },
};

export default function PracticeAreas() {
  const [q, setQ] = useState('');
  const [tab, setTab] = useState('all');
  const query = q.trim().toLowerCase();
  const areas = PRACTICE_AREAS
    .filter((a) => tab === 'all' || a.id === tab)
    .map((a) => ({ ...a, services: a.services.filter((s) => !query || s.toLowerCase().includes(query)) }))
    .filter((a) => a.services.length);
  const total = PRACTICE_AREAS.reduce((n, a) => n + a.services.length, 0);
  const panelRef = useRef(null);
  const listRef = useRef(null);
  const [jump, setJump] = useState({ show: false, top: 0, current: '' });

  // Phones: once the search box has scrolled away, a slim bar lets you jump between areas.
  useEffect(() => {
    const onScroll = () => {
      const panel = panelRef.current, list = listRef.current;
      if (!panel || !list || window.innerWidth > 700) { setJump((j) => (j.show ? { ...j, show: false } : j)); return; }
      const head = document.querySelector('.site-header.stuck');
      const top = head ? Math.round(head.getBoundingClientRect().bottom) : 0;
      const show = panel.getBoundingClientRect().bottom < top && list.getBoundingClientRect().bottom > top + 160;
      let current = '';
      list.querySelectorAll('.area-card').forEach((el) => { if (el.getBoundingClientRect().top < top + 140) current = el.id; });
      setJump((j) => (j.show === show && j.top === top && j.current === current ? j : { show, top, current }));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, []);

  const jumpRef = useRef(null);
  useEffect(() => {
    const on = jumpRef.current?.querySelector('.on');
    if (on && jump.show) on.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [jump.current, jump.show]);

  const goTo = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - jump.top - 64, behavior: 'smooth' });
  };
  const backToSearch = () => {
    const panel = panelRef.current;
    if (!panel) return;
    window.scrollTo({ top: panel.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
    setTimeout(() => panel.querySelector('input')?.focus({ preventScroll: true }), 450);
  };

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
          <div ref={panelRef} className="float-panel stack gap-12" style={{ padding: 16 }}>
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

      {areas.length > 1 && (
        <nav ref={jumpRef} className={`pa-jump${jump.show ? ' show' : ''}`} style={{ top: jump.top }} aria-label="Jump to a practice area" aria-hidden={!jump.show}>
          <button type="button" className="pa-jump-search" onClick={backToSearch} aria-label="Search services" tabIndex={jump.show ? 0 : -1}><Icon name="search" size={17} /></button>
          {areas.map((a) => (
            <button key={a.id} type="button" className={jump.current === a.id ? 'on' : ''} onClick={() => goTo(a.id)} tabIndex={jump.show ? 0 : -1}>
              {SHORT[a.id] || a.title}
            </button>
          ))}
        </nav>
      )}

      <section ref={listRef} className="container pa-list" style={{ paddingTop: 40, paddingBottom: 96 }}>
        {areas.length > 0 && (
          <p className="muted row gap-8 pa-legend-top">
            <span className="pa-dot" /> Detailed guide available · other services open a quick enquiry
          </p>
        )}
        {areas.length === 0 && (
          <div className="stack gap-12" style={{ padding: '40px 0' }}>
            <p className="muted">No services match “{q}”.</p>
            <Link to="/contact" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>Ask a lawyer instead</Link>
          </div>
        )}
        {areas.map((a) => (
          <section key={a.id} id={a.id} className="area-card reveal">
            <div className="stack gap-16">
              <div className="area-visual" aria-hidden="true">
                <img src={AREA_INFO[a.id]?.art} alt="" width="800" height="710" loading="lazy" />
                <span className="area-num">{a.num.split(' /')[0]}</span>
                <span className="area-count"><b>{a.services.length}</b> services</span>
                <span className="ic-badge dark area-ic"><Icon name={a.icon} size={22} /></span>
              </div>
              <h2 style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.15 }}>{a.title}</h2>
              <p className="muted" style={{ fontSize: 15, lineHeight: 1.65 }}>{a.intro}</p>
              {AREA_INFO[a.id] && (
                <>
                  <ol className="flow" aria-label="How a matter usually goes">
                    {AREA_INFO[a.id].steps.map((st, i) => <li key={st}><span className="flow-dot">{i + 1}</span><span className="flow-label">{st}</span></li>)}
                  </ol>
                  <div className="row wrap gap-8">
                    {AREA_INFO[a.id].tags.map(([ic, l]) => <span key={l} className="info-tag"><Icon name={ic} size={15} />{l}</span>)}
                  </div>
                </>
              )}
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
        <p className="muted row gap-8 pa-legend" style={{ fontSize: 13, marginTop: 20 }}>
          <span style={{ width: 7, height: 7, borderRadius: 999, background: 'var(--sky)', display: 'inline-block' }} /> Detailed guide available · other services open a quick enquiry
        </p>
      </section>
      <CtaBand />
    </>
  );
}
