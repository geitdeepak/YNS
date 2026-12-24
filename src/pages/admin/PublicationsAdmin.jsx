import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../../components/Icon';
import { AdminHeader } from './AdminLayout';
import { StatusBadge, useFlash } from './common';
import { useData } from '../../state/DataContext';
import { PUB_TYPES } from '../../data/content';
import { isPlaceholder } from '../../data/seo';
import { coverFor, formatDate, readingTime } from '../../lib/utils';

const DAY = 86400000;
const text = (html = '') => html.replace(/<[^>]+>/g, ' ').trim();
const placeholderBody = (html) => !text(html) || isPlaceholder(html) || /^\[[^\]]*\]$/.test(text(html).split(/\s{2,}/)[0]);
export const isLive = (p) => p.status === 'Published' || (p.status === 'Scheduled' && p.date && new Date(p.date) <= new Date());

/* What still stops a publication from looking finished on the website. */
export function problems(p) {
  const out = [];
  if (!p.title?.trim() || /^\[.*\]$/.test(p.title.trim())) out.push('Title');
  if (placeholderBody(p.body)) out.push('Placeholder text');
  if (!p.summary?.trim() || /^\[.*\]$/.test(p.summary.trim())) out.push('Summary');
  return out;
}

function when(p) {
  if (!p.date) return 'No date';
  const d = Math.round((new Date(p.date).getTime() - Date.now()) / DAY);
  if (p.status === 'Scheduled' && d > 0) return `In ${d} day${d > 1 ? 's' : ''} · ${formatDate(p.date)}`;
  return formatDate(p.date);
}

const daysAgo = (iso) => Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / DAY));

export default function PublicationsAdmin() {
  const { publications, savePublication, deletePublication } = useData();
  const navigate = useNavigate();
  const [view, setView] = useState('All');
  const [type, setType] = useState('All');
  const [sort, setSort] = useState('recent');
  const [q, setQ] = useState('');
  const [flash, setFlash] = useFlash();
  const [menu, setMenu] = useState(null);
  // Close the phone "⋯" menu on any outside tap.
  useEffect(() => {
    if (!menu) return undefined;
    const close = (e) => { if (!e.target.closest('.pub-menu')) setMenu(null); };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [menu]);

  const VIEWS = useMemo(() => [
    ['All', 'All', () => true],
    ['Published', 'Published', isLive],
    ['Scheduled', 'Scheduled', (p) => p.status === 'Scheduled' && !isLive(p)],
    ['Draft', 'Drafts', (p) => p.status === 'Draft'],
    ['Fix', 'Needs content', (p) => problems(p).length > 0],
  ], []);
  const count = (k) => publications.filter(VIEWS.find(([v]) => v === k)[2]).length;

  const rows = useMemo(() => {
    const test = VIEWS.find(([v]) => v === view)[2];
    const query = q.trim().toLowerCase();
    const out = publications
      .filter(test)
      .filter((p) => type === 'All' || p.type === type)
      .filter((p) => !query || `${p.title} ${p.summary} ${p.author} ${(p.topics || []).join(' ')}`.toLowerCase().includes(query));
    const key = sort === 'date' ? (p) => p.date || '' : (p) => p.updatedAt || p.date || '';
    return out.sort((a, b) => key(b).localeCompare(key(a)));
  }, [publications, view, type, sort, q, VIEWS]);

  const live = publications.filter(isLive).sort((a, b) => b.date.localeCompare(a.date));
  const next = publications.filter((p) => p.status === 'Scheduled' && !isLive(p)).sort((a, b) => a.date.localeCompare(b.date))[0];
  const toFix = publications.filter((p) => problems(p).length > 0);
  const liveToFix = live.filter((p) => problems(p).length > 0);
  const lastGap = live[0] ? daysAgo(live[0].date) : null;
  const thisMonth = live.filter((p) => daysAgo(p.date) <= 30).length;

  const duplicate = (p) => {
    const id = savePublication({ ...p, id: undefined, title: `Copy of ${p.title}`, status: 'Draft', date: '', updatedAt: undefined });
    setFlash('Copied as a draft');
    navigate(`/admin/publications/${id}`);
  };
  const remove = (p) => {
    if (window.confirm(`Delete “${p.title}”? ${isLive(p) ? 'It will disappear from the website. ' : ''}This cannot be undone.`)) { deletePublication(p.id); setFlash('Publication deleted'); }
  };
  const filtersOn = view !== 'All' || type !== 'All' || q.trim();

  return (
    <>
      <AdminHeader title="Publications" subtitle="Articles, newsletters, news items and IP alerts">
        <Link to="/admin/publications/new" className="btn btn-navy btn-sm"><Icon name="plus" size={16} />New publication</Link>
      </AdminHeader>

      <div className={`insight${liveToFix.length || lastGap === null || lastGap > 30 ? '' : ' calm'}`}>
        <span className="insight-ic"><Icon name={liveToFix.length ? 'bulb' : 'calendar'} size={20} /></span>
        <p className="grow">
          {lastGap === null ? <>Nothing is published yet. </> : <>Last published <b>{lastGap === 0 ? 'today' : `${lastGap} day${lastGap > 1 ? 's' : ''} ago`}</b><span className="hide-sm"> — “{live[0].title}”</span>. </>}
          {next ? <>Next up: <b>{next.type.toLowerCase()} {when(next).split(' · ')[0].toLowerCase()}</b>. </> : <>Nothing is scheduled — regular posts help the site rank in search. </>}
          {liveToFix.length > 0 && <><b>{liveToFix.length} live item{liveToFix.length > 1 ? 's' : ''}</b> still {liveToFix.length > 1 ? 'show' : 'shows'} placeholder text and {liveToFix.length > 1 ? 'are' : 'is'} hidden from Google.</>}
        </p>
        {toFix.length > 0 && view !== 'Fix' && <button type="button" className="btn btn-white btn-sm" onClick={() => setView('Fix')}>Review {toFix.length}</button>}
      </div>

      <div className="g4 kpis lead-kpis" style={{ gap: 16 }}>
        {[
          ['Published', 'Live on the website', live.length, `${thisMonth} in the last 30 days`, 'check'],
          ['Scheduled', 'Scheduled', count('Scheduled'), next ? `Next ${formatDate(next.date)}` : 'Nothing queued', 'calendar'],
          ['Draft', 'Drafts', count('Draft'), 'Not visible to visitors', 'edit'],
          ['Fix', 'Needs content', toFix.length, 'Placeholder title, text or summary', 'bulb', toFix.length > 0],
        ].map(([v, label, value, hint, icon, warn]) => (
          <button key={v} type="button" className={`panel kpi kpi-link kpi-btn${warn ? ' tone-warn' : ''}${view === v ? ' active' : ''}`} onClick={() => setView(view === v ? 'All' : v)}>
            <span className="kpi-head">{label}<span className="kpi-ic"><Icon name={icon} size={16} /></span></span>
            <b className="kpi-value">{value}</b>
            <span className="muted" style={{ fontSize: 12 }}>{hint}</span>
          </button>
        ))}
      </div>

      <section className="panel" style={{ overflow: 'hidden' }}>
        <div className="lead-tabs" role="tablist" aria-label="Publication status">
          {VIEWS.map(([k, label]) => (
            <button key={k} type="button" role="tab" aria-selected={view === k} className={view === k ? 'on' : ''} onClick={(e) => { setView(k); e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }}>
              {label}<span className={`cnt${k === 'Fix' && count(k) ? ' hot' : ''}`}>{count(k)}</span>
            </button>
          ))}
        </div>
        <div className="lead-filters">
          <label className="search-pill" style={{ flex: '1 1 220px' }}>
            <Icon name="search" size={16} /><span className="sr">Search publications</span>
            <input placeholder="Search title, summary, topic or author" value={q} onChange={(e) => setQ(e.target.value)} style={{ fontSize: 14, padding: '10px 0' }} />
          </label>
          <select className="input input-sm" value={type} onChange={(e) => setType(e.target.value)} aria-label="Type">
            <option value="All">All types</option>{PUB_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
          <select className="input input-sm" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
            <option value="recent">Last edited</option><option value="date">Publish date</option>
          </select>
        </div>

        <ul className="pub-list">
          {rows.length === 0 && (
            <li className="pub-empty">
              <span className="muted">{publications.length ? 'Nothing matches these filters.' : 'No publications yet.'}</span>
              {filtersOn
                ? <button type="button" className="btn btn-outline btn-sm" onClick={() => { setView('All'); setType('All'); setQ(''); }}>Clear filters</button>
                : <Link to="/admin/publications/new" className="btn btn-navy btn-sm"><Icon name="plus" size={15} />Write the first one</Link>}
            </li>
          )}
          {rows.map((p) => {
            const issues = problems(p);
            return (
              <li key={p.id} className={`pub-row${menu === p.id ? ' menu-open' : ''}`}>
                <Link to={`/admin/publications/${p.id}`} className="pub-row-main">
                  <span className="pub-row-thumb" style={{ backgroundImage: `url(${coverFor(p)})` }} aria-hidden="true" />
                  <span className="stack grow" style={{ gap: 4, minWidth: 0 }}>
                    <span className="row wrap gap-6 pub-row-meta">
                      <span className="badge badge-tint">{p.type}</span>
                      <span className="show-sm"><StatusBadge s={isLive(p) ? 'Published' : p.status} /></span>
                      {(p.topics || []).slice(0, 2).map((t) => <span key={t} className="muted">{t}</span>)}
                      {p.email && <span className="badge badge-blue"><Icon name="mail" size={12} />For newsletter</span>}
                    </span>
                    <b className="pub-row-title">{p.title || '(Untitled)'}</b>
                    {p.summary && !/^\[.*\]$/.test(p.summary.trim()) && <span className="muted pub-row-sum">{p.summary}</span>}
                    <span className="row wrap gap-6 pub-row-foot">
                      <span className="muted m">{p.author}</span>
                      <span className="muted m">{when(p)}</span>
                      {!placeholderBody(p.body) && <span className="muted m">{readingTime(p.body)} min read</span>}
                      {p.titleHi && <span className="badge badge-grey">हिंदी</span>}
                      {issues.length > 0 && <span className="badge badge-warn" title="Shown on the site but hidden from Google until filled in">To finish: {issues.join(', ')}</span>}
                    </span>
                  </span>
                </Link>
                <span className="pub-row-side">
                  <StatusBadge s={isLive(p) ? 'Published' : p.status} />
                  <span className="pub-menu show-sm">
                    <button type="button" className="icon-btn pub-act" aria-haspopup="menu" aria-expanded={menu === p.id} aria-label={`More actions for ${p.title}`} onClick={() => setMenu(menu === p.id ? null : p.id)}>⋯</button>
                    {menu === p.id && (
                      <span className="pub-menu-list" role="menu">
                        <Link role="menuitem" to={`/admin/publications/${p.id}`}><Icon name="edit" size={15} />Edit</Link>
                        {isLive(p) && <a role="menuitem" href={`/publications/${p.id}`} target="_blank" rel="noopener noreferrer"><Icon name="external" size={15} />View on website</a>}
                        <button role="menuitem" type="button" onClick={() => { setMenu(null); duplicate(p); }}><Icon name="doc" size={15} />Duplicate as draft</button>
                        <button role="menuitem" type="button" className="danger" onClick={() => { setMenu(null); remove(p); }}><Icon name="trash" size={15} />Delete</button>
                      </span>
                    )}
                  </span>
                  <span className="row gap-6 hide-sm">
                    {isLive(p) && <a href={`/publications/${p.id}`} target="_blank" rel="noopener noreferrer" className="icon-btn pub-act" aria-label={`View ${p.title} on the website`} title="View on website"><Icon name="external" size={15} /></a>}
                    <Link to={`/admin/publications/${p.id}`} className="icon-btn pub-act" aria-label={`Edit ${p.title}`} title="Edit"><Icon name="edit" size={15} /></Link>
                    <button type="button" className="icon-btn pub-act" onClick={() => duplicate(p)} aria-label={`Duplicate ${p.title}`} title="Duplicate as draft"><Icon name="doc" size={15} /></button>
                    <button type="button" className="icon-btn pub-act" style={{ color: 'var(--danger)' }} onClick={() => remove(p)} aria-label={`Delete ${p.title}`} title="Delete"><Icon name="trash" size={15} /></button>
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
        <p className="muted lead-foot">{rows.length} of {publications.length} publications</p>
      </section>
      {flash}
    </>
  );
}
