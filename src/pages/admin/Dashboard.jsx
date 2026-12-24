import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon';
import { AdminHeader } from './AdminLayout';
import { LEAD_STATUSES, StatusBadge } from './common';
import useNarrow from '../../lib/useNarrow';
import { AREAS } from '../../lib/access';
import { useAuth } from '../../state/AuthContext';
import { useData } from '../../state/DataContext';
import { formatDate, initials, timeAgo } from '../../lib/utils';
import { countryName, fetchVisitorStats } from '../../lib/visitorStats';
import { RankedBars } from './Visitors';
import { jobState } from '../../lib/careers';

const DAY = 86400000;
// Ordinal blue ramp for the pipeline (validated: monotone lightness, visible steps); "Closed" is neutral grey.
const STAGE_COLOR = { New: '#7ab3f7', Contacted: '#3b82f6', 'Consultation booked': '#1d4ed8', Converted: '#0b2a7a', Closed: '#b8c2d3' };

const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };
const ago = (iso) => {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 60) return `${Math.max(1, m)} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hour${h > 1 ? 's' : ''} ago`;
  const d = Math.round(h / 24);
  return `${d} day${d > 1 ? 's' : ''} ago`;
};

/* Change vs the previous period: arrow + text, never colour alone. */
function Change({ cur, prev, label }) {
  if (!prev && !cur) return <span className="muted">{label}</span>;
  if (!prev) return <><span className="delta up">New</span><span className="muted">{label}</span></>;
  const c = Math.round(((cur - prev) / prev) * 100);
  return (
    <>
      <span className={`delta ${c > 0 ? 'up' : c < 0 ? 'down' : 'flat'}`}>{c === 0 ? 'No change' : `${c > 0 ? '▲' : '▼'} ${Math.abs(c)}%`}</span>
      <span className="muted">{label}</span>
    </>
  );
}

function Tile({ to, label, icon, value, children, tone }) {
  return (
    <Link to={to} className={`panel kpi kpi-link${tone ? ` tone-${tone}` : ''}`}>
      <span className="kpi-head">{label}<span className="kpi-ic"><Icon name={icon} size={16} /></span></span>
      <b className="kpi-value">{value}</b>
      <span className="row wrap gap-8" style={{ fontSize: 12 }}>{children}</span>
    </Link>
  );
}

/* Enquiries per week, last 8 weeks: one series, one colour, hover/focus tooltip, values also in aria-labels. */
function WeeklyLeads({ leads }) {
  const [hover, setHover] = useState(null);
  const now = Date.now();
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const end = now - (7 - i) * 7 * DAY;
    const start = end - 7 * DAY;
    return { start, end, n: leads.filter((l) => { const t = new Date(l.at).getTime(); return t > start && t <= end; }).length };
  });
  const top = Math.max(4, Math.ceil(Math.max(...weeks.map((w) => w.n)) / 2) * 2);
  const h = weeks[hover];
  const short = (ms) => formatDate(new Date(ms).toISOString(), { day: 'numeric', month: 'short' });
  const label = (w) => `${short(w.start + DAY)} – ${short(w.end)}`;
  return (
    <section className="panel" style={{ flex: '999 1 420px', minWidth: 0 }}>
      <div className="panel-head">
        <span className="stack gap-6"><h2>Enquiries per week</h2><span className="muted" style={{ fontSize: 13 }}>Last 8 weeks · {weeks.reduce((a, w) => a + w.n, 0)} in total</span></span>
        <Link to="/admin/leads" className="link-arrow" style={{ fontSize: 14 }}>All leads <Icon name="arrow" size={15} /></Link>
      </div>
      <div className="daily-wrap" style={{ gridTemplateRows: '160px auto' }}>
        <div className="daily-axis" aria-hidden="true"><span>{top}</span><span>{Math.round(top / 2)}</span><span>0</span></div>
        <div className="daily-plot weekly" onMouseLeave={() => setHover(null)}>
          <span className="grid-line" style={{ bottom: '50%' }} /><span className="grid-line" style={{ bottom: '100%' }} />
          {weeks.map((w, i) => (
            <span key={w.start} className={`daily-col${hover === i ? ' on' : ''}${i === weeks.length - 1 ? ' current' : ''}`} tabIndex={0}
              aria-label={`${label(w)}: ${w.n} enquiries`} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)}>
              <span className="daily-bar" style={{ height: `${(w.n / top) * 100}%` }} />
            </span>
          ))}
          {h && <span className="chart-tip" style={{ left: `${Math.min(85, Math.max(15, ((hover + 0.5) / weeks.length) * 100))}%` }}><b>{h.n} enquir{h.n === 1 ? 'y' : 'ies'}</b><span>{label(h)}</span></span>}
        </div>
        <div className="daily-x" aria-hidden="true"><span>8 weeks ago</span><span>This week</span></div>
      </div>
    </section>
  );
}

/* Where leads are in the pipeline: one segmented bar (part-to-whole, 5 stages) with a labelled legend. */
function Pipeline({ leads }) {
  const counts = LEAD_STATUSES.map((s) => [s, leads.filter((l) => l.st === s).length]);
  const total = leads.length || 1;
  const converted = counts.find(([s]) => s === 'Converted')[1];
  return (
    <section className="panel" style={{ flex: '1 1 320px', minWidth: 0 }}>
      <div className="panel-head">
        <span className="stack gap-6"><h2>Lead pipeline</h2><span className="muted" style={{ fontSize: 13 }}>{Math.round((converted / total) * 100)}% of all leads became clients</span></span>
      </div>
      <div className="panel-pad stack gap-16">
        <div className="pipe-bar" role="img" aria-label={counts.map(([s, n]) => `${s} ${n}`).join(', ')}>
          {counts.filter(([, n]) => n).map(([s, n]) => <span key={s} title={`${s}: ${n}`} style={{ flexGrow: n, background: STAGE_COLOR[s] }} />)}
        </div>
        <ul className="pipe-legend">
          {counts.map(([s, n]) => <li key={s}><span className="sw" style={{ background: STAGE_COLOR[s] }} />{s}<b>{n}</b></li>)}
        </ul>
      </div>
    </section>
  );
}

/* Top countries over the last 30 days, linking to the full Visitors report. */
function VisitorsCard() {
  const [r, setR] = useState(null);
  useEffect(() => { let alive = true; fetchVisitorStats(30).then((x) => alive && setR(x.report)); return () => { alive = false; }; }, []);
  const abroad = r ? r.countries.filter((c) => c.code !== 'IN' && c.code !== 'XX').reduce((a, c) => a + c.visits, 0) : 0;
  return (
    <section className="panel panel-pad stack gap-12">
      <div className="row" style={{ justifyContent: 'space-between', gap: 10 }}>
        <h2 style={{ fontSize: 17 }}>Visitors by country</h2>
        <Link to="/admin/visitors" className="link-arrow" style={{ fontSize: 14 }}>Report <Icon name="arrow" size={15} /></Link>
      </div>
      {!r ? <span className="muted" style={{ fontSize: 14 }}>Loading…</span> : (
        <>
          <span className="muted" style={{ fontSize: 13 }}>
            {r.totals.visits.toLocaleString('en-IN')} visits · {r.totals.visits ? Math.round((abroad / r.totals.visits) * 100) : 0}% from outside India · 30 days{r.demo ? ' · demo data' : ''}
          </span>
          <div className="nowrap-names">
            <RankedBars compact label="Country" total={r.totals.visits}
              rows={r.countries.slice(0, 5).map((c) => ({ key: c.code, flag: c.code, name: countryName(c.code), visits: c.visits }))} />
          </div>
        </>
      )}
    </section>
  );
}

/* For people without Leads: shortcuts to the areas their role includes. */
function QuickLinks({ can }) {
  const mine = AREAS.filter(([k]) => can(k));
  return (
    <section className="panel panel-pad stack gap-12">
      <h2 style={{ fontSize: 17 }}>Your areas</h2>
      {mine.length === 0
        ? <p className="muted" style={{ fontSize: 14 }}>Your role doesn’t include any areas yet. Ask the firm’s admin to set it up in Users &amp; roles.</p>
        : <div className="quick-links">
          {mine.map(([k, label, text, icon]) => (
            <Link key={k} to={`/admin/${k}`} className="quick-link">
              <span className="kpi-ic"><Icon name={icon} size={16} /></span>
              <span className="stack" style={{ gap: 2, minWidth: 0 }}><b>{label}</b><span className="muted">{text}</span></span>
            </Link>
          ))}
        </div>}
    </section>
  );
}

export default function Dashboard() {
  const { leads: allLeads, publications, subscribers, jobs, applications } = useData();
  const { user, can, scopeLeads } = useAuth();
  // Each part shows only if the person's role includes that area.
  const L = can('leads');
  const leads = L ? scopeLeads(allLeads) : [];
  const narrow = useNarrow();
  const [mix, setMix] = useState('sources');
  const now = Date.now();
  const inRange = (iso, from, to) => { const t = new Date(iso).getTime(); return t > from && t <= to; };

  const thisWeek = leads.filter((l) => inRange(l.at, now - 7 * DAY, now)).length;
  const lastWeek = leads.filter((l) => inRange(l.at, now - 14 * DAY, now - 7 * DAY)).length;
  const waitingLeads = leads.filter((l) => l.st === 'New').sort((a, b) => a.at.localeCompare(b.at));
  const oldest = waitingLeads[0];
  const overdue = waitingLeads.filter((l) => now - new Date(l.at).getTime() > DAY).length;
  const converted = leads.filter((l) => l.st === 'Converted').length;
  const activeSubs = subscribers.filter((s) => s.status === 'Active').length;
  const subsMonth = subscribers.filter((s) => inRange(s.at, now - 30 * DAY, now)).length;
  const subsPrevMonth = subscribers.filter((s) => inRange(s.at, now - 60 * DAY, now - 30 * DAY)).length;
  const nextSend = publications.filter((p) => p.status === 'Scheduled' && p.email).sort((a, b) => a.date.localeCompare(b.date))[0];

  const today = new Date().toISOString().slice(0, 10);
  const dueFollowUps = leads.filter((l) => l.followUp && l.followUp <= today && l.st !== 'Closed' && l.st !== 'Converted')
    .sort((a, b) => a.followUp.localeCompare(b.followUp)).slice(0, 5);

  const bySource = leads.reduce((acc, l) => ({ ...acc, [l.src]: (acc[l.src] || 0) + 1 }), {});
  const byService = Object.entries(leads.reduce((acc, l) => ({ ...acc, [l.s]: (acc[l.s] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const firstName = (user?.name || '').split(' ')[0];

  return (
    <>
      <AdminHeader title={`${greeting()}${firstName && firstName !== 'Admin' ? `, ${firstName}` : ''}`}
        subtitle={new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}>
        {L && <Link to="/admin/leads" className="btn btn-outline btn-sm"><Icon name="list" size={16} />Leads</Link>}
        {can('blogs') && <Link to="/admin/blogs/new" className="btn btn-navy btn-sm"><Icon name="plus" size={16} />New blog</Link>}
      </AdminHeader>

      {!L && <QuickLinks can={can} />}

      {/* What needs doing first */}
      {L && <div className={`insight${waitingLeads.length || dueFollowUps.length ? '' : ' calm'}`}>
        <span className="insight-ic"><Icon name={waitingLeads.length ? 'clock' : 'check'} size={20} /></span>
        <p className="grow">
          {waitingLeads.length
            ? <><b>{waitingLeads.length} enquir{waitingLeads.length === 1 ? 'y is' : 'ies are'} waiting for a reply</b> — the oldest arrived {ago(oldest.at)}{overdue ? <> ({overdue} past the 1-working-day promise)</> : ''}.</>
            : <><b>All caught up.</b> Every enquiry has had a reply.</>}
          {dueFollowUps.length > 0 && <> {dueFollowUps.length} follow-up{dueFollowUps.length === 1 ? ' is' : 's are'} due.</>}
        </p>
        {oldest && <Link to={`/admin/leads?id=${oldest.id}`} className="btn btn-sky btn-sm">Reply now <Icon name="arrow" size={15} /></Link>}
      </div>}

      <div className="g4 kpis lead-kpis" style={{ gap: 16 }}>
        {L && <>
        <Tile to="/admin/leads" label="New leads this week" icon="plus" value={thisWeek}>
          <Change cur={thisWeek} prev={lastWeek} label="vs last week" />
        </Tile>
        <Tile to={oldest ? `/admin/leads?id=${oldest.id}` : '/admin/leads'} label="Waiting for reply" icon="clock" value={waitingLeads.length} tone={overdue ? 'warn' : undefined}>
          {overdue ? <span className="delta down">{overdue} overdue</span> : null}
          <span className="muted">{oldest ? `Oldest ${ago(oldest.at)}` : 'Nothing waiting'}</span>
        </Tile>
        <Tile to="/admin/leads" label="Converted to clients" icon="check" value={converted}>
          <span className="muted">{leads.length ? Math.round((converted / leads.length) * 100) : 0}% of all leads</span>
        </Tile>
        </>}
        {can('newsletter') && <Tile to="/admin/newsletter" label="Active subscribers" icon="user" value={activeSubs}>
          <Change cur={subsMonth} prev={subsPrevMonth} label={`${subsMonth} new this month`} />
        </Tile>}
      </div>

      {/* On phones the columns below dissolve and .dash-flow reorders the cards: to-dos first, charts after. */}
      <div className="dash-flow">
      {L && <div className="row wrap gap-20 dash-charts" style={{ alignItems: 'stretch' }}>
        <WeeklyLeads leads={leads} />
        <Pipeline leads={leads} />
      </div>}

      <div className="row wrap gap-20 dash-main" style={{ alignItems: 'flex-start' }}>
        <div className="stack gap-20 dash-col" style={{ flex: '999 1 520px', minWidth: 0 }}>
        {L && <>
        <section className="panel d-latest" style={{ minWidth: 0, overflow: 'hidden' }}>
          <div className="panel-head"><h2>Latest leads</h2><Link to="/admin/leads" className="link-arrow" style={{ fontSize: 14 }}>All leads <Icon name="arrow" size={15} /></Link></div>
          <div className="table-wrap">
            <table className="table rtable" style={{ minWidth: 520 }}>
              <thead><tr><th>Lead</th><th>Service</th><th>Received</th><th>Status</th></tr></thead>
              <tbody>
                {leads.length === 0 && <tr><td colSpan={4} className="muted" style={{ padding: 24 }}>No leads yet.</td></tr>}
                {leads.slice(0, 6).map((l) => (
                  <tr key={l.id}>
                    <td className="c-main"><Link to={`/admin/leads?id=${l.id}`} className="row gap-10" style={{ color: 'var(--ink)', textDecoration: 'none' }}><span className="avatar avatar-sm">{initials(l.n)}</span><b>{l.n}</b></Link></td>
                    <td className="c-meta c-indent">{l.s}</td><td className="muted nowrap c-meta">{timeAgo(l.at)}</td><td className="c-end"><StatusBadge s={l.st} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        {narrow ? (
          /* Phones: sources and services share one card with a switch. */
          <section className="panel panel-pad stack gap-12 d-sources">
            <div className="row" style={{ justifyContent: 'space-between', gap: 10 }}>
              <h2 style={{ fontSize: 17 }}>Leads by</h2>
              <div className="seg seg-sm" role="group" aria-label="Group leads by">
                {[['sources', 'Source'], ['services', 'Service']].map(([k, l]) => <button key={k} type="button" className={mix === k ? 'on' : ''} aria-pressed={mix === k} onClick={() => setMix(k)}>{l}</button>)}
              </div>
            </div>
            <RankedBars compact label={mix === 'sources' ? 'Source' : 'Service'} total={leads.length}
              rows={(mix === 'sources' ? Object.entries(bySource).sort((a, b) => b[1] - a[1]) : byService).map(([s, n]) => ({ key: s, name: s, visits: n }))} />
          </section>
        ) : (
        <div className="row wrap gap-20 d-sources" style={{ alignItems: 'stretch' }}>
          <section className="panel panel-pad stack gap-12" style={{ flex: '1 1 260px', minWidth: 0 }}>
            <h2 style={{ fontSize: 17 }}>Where leads come from</h2>
            <RankedBars compact label="Source" total={leads.length} rows={Object.entries(bySource).sort((a, b) => b[1] - a[1]).map(([s, n]) => ({ key: s, name: s, visits: n }))} />
          </section>
          <section className="panel panel-pad stack gap-10" style={{ flex: '1 1 260px', minWidth: 0 }}>
            <h2 style={{ fontSize: 17 }}>Top services asked about</h2>
            {byService.map(([s, n]) => <span key={s} className="row" style={{ justifyContent: 'space-between', fontSize: 14 }}><span>{s}</span><span className="badge badge-tint">{n}</span></span>)}
          </section>
        </div>
        )}
        </>}
        </div>

        <div className="stack gap-20 dash-col" style={{ flex: '1 1 320px', minWidth: 0 }}>
          {L && <section className={`panel panel-pad stack gap-10 d-follow${dueFollowUps.length ? '' : ' is-empty'}`}>
            <h2 style={{ fontSize: 17 }}>Follow-ups due</h2>
            {dueFollowUps.length === 0
              ? <span className="muted" style={{ fontSize: 14 }}>Nothing due. Set a “Follow up on” date on a lead to see it here.</span>
              : dueFollowUps.map((l) => (
                <Link key={l.id} to={`/admin/leads?id=${l.id}`} className="row gap-10 follow-row">
                  <span className="avatar avatar-sm">{initials(l.n)}</span>
                  <span className="grow"><b style={{ display: 'block' }}>{l.n}</b><span className="muted" style={{ fontSize: 12 }}>{l.s}</span></span>
                  <span className={`badge ${l.followUp < today ? 'badge-warn' : 'badge-blue'}`}>{l.followUp < today ? 'Overdue' : 'Today'}</span>
                </Link>
              ))}
          </section>}
          {can('careers') && (() => {
            const fresh = applications.filter((a) => a.status === 'New').sort((a, b) => b.at.localeCompare(a.at));
            const openJobs = jobs.filter((j) => jobState(j) === 'Open').length;
            return (
              <section className="panel panel-pad stack gap-10 d-careers">
                <span className="row gap-8" style={{ justifyContent: 'space-between' }}>
                  <h2 style={{ fontSize: 17 }}>Job applications</h2>
                  <Link to="/admin/careers" style={{ fontSize: 13 }}>Open</Link>
                </span>
                <span className="muted" style={{ fontSize: 13 }}>{openJobs ? `${openJobs} open job${openJobs === 1 ? '' : 's'}` : 'No open jobs — the Careers page says “No openings right now”'} · {fresh.length} new</span>
                {fresh.slice(0, 3).map((a) => (
                  <Link key={a.id} to={`/admin/careers?id=${a.id}`} className="row gap-10 follow-row">
                    <span className="avatar avatar-sm">{initials(a.name)}</span>
                    <span className="grow" style={{ minWidth: 0 }}><b style={{ display: 'block' }}>{a.name}</b><span className="muted" style={{ fontSize: 12 }}>{a.jobTitle}</span></span>
                    <span className="muted nowrap" style={{ fontSize: 12 }}>{timeAgo(a.at)}</span>
                  </Link>
                ))}
                {!fresh.length && <span className="muted" style={{ fontSize: 14 }}>No new applications.</span>}
              </section>
            );
          })()}
          {can('visitors') && <div className="d-visitors"><VisitorsCard /></div>}
          {(can('blogs') || can('newsletter')) && <section className="panel panel-pad stack gap-8 d-news">
            <h2 style={{ fontSize: 17 }}>Next newsletter</h2>
            {nextSend
              ? <><b>{nextSend.title}</b><span className="muted" style={{ fontSize: 14 }}>Scheduled for {formatDate(nextSend.date)}</span>{can('blogs') && <Link to={`/admin/blogs/${nextSend.id}`} style={{ fontSize: 14 }}>Edit</Link>}</>
              : <span className="muted" style={{ fontSize: 14 }}>Nothing scheduled.{can('blogs') && <> <Link to="/admin/blogs/new?type=Newsletter">Write one</Link></>}</span>}
          </section>}
        </div>
      </div>
      </div>
    </>
  );
}
