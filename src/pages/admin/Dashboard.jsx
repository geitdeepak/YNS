import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon';
import { AdminHeader } from './AdminLayout';
import { Kpi, StatusBadge } from './common';
import { useData } from '../../state/DataContext';
import { formatDate, initials, timeAgo } from '../../lib/utils';
import { countryName, fetchVisitorStats } from '../../lib/visitorStats';
import { RankedBars } from './Visitors';

/* Top countries over the last 30 days, linking to the full Visitors report. */
function VisitorsCard() {
  const [r, setR] = useState(null);
  useEffect(() => { let alive = true; fetchVisitorStats(30).then((x) => alive && setR(x.report)); return () => { alive = false; }; }, []);
  return (
    <section className="panel panel-pad stack gap-12">
      <div className="row" style={{ justifyContent: 'space-between', gap: 10 }}>
        <h2 style={{ fontSize: 17 }}>Visitors by country</h2>
        <Link to="/admin/visitors" className="link-arrow" style={{ fontSize: 14 }}>Report <Icon name="arrow" size={15} /></Link>
      </div>
      {!r ? <span className="muted" style={{ fontSize: 14 }}>Loading…</span> : (
        <>
          <span className="muted" style={{ fontSize: 13 }}>{r.totals.visits.toLocaleString('en-IN')} visits · last 30 days{r.demo ? ' · demo data' : ''}</span>
          <RankedBars compact label="Country" total={r.totals.visits}
            rows={r.countries.slice(0, 5).map((c) => ({ key: c.code, flag: c.code, name: countryName(c.code), visits: c.visits }))} />
        </>
      )}
    </section>
  );
}

export default function Dashboard() {
  const { leads, publications, subscribers } = useData();
  const week = Date.now() - 7 * 86400000;
  const month = Date.now() - 30 * 86400000;
  const newWeek = leads.filter((l) => new Date(l.at) >= week).length;
  const waiting = leads.filter((l) => l.st === 'New').length;
  const converted = leads.filter((l) => l.st === 'Converted').length;
  const activeSubs = subscribers.filter((s) => s.status === 'Active').length;
  const nextSend = publications.filter((p) => p.status === 'Scheduled' && p.email).sort((a, b) => a.date.localeCompare(b.date))[0];

  const today = new Date().toISOString().slice(0, 10);
  const dueFollowUps = leads.filter((l) => l.followUp && l.followUp <= today && l.st !== 'Closed' && l.st !== 'Converted')
    .sort((a, b) => a.followUp.localeCompare(b.followUp)).slice(0, 5);

  const bySource = leads.reduce((acc, l) => ({ ...acc, [l.src]: (acc[l.src] || 0) + 1 }), {});
  const maxSrc = Math.max(1, ...Object.values(bySource));
  const byService = Object.entries(leads.reduce((acc, l) => ({ ...acc, [l.s]: (acc[l.s] || 0) + 1 }), {})).sort((a, b) => b[1] - a[1]).slice(0, 5);

  return (
    <>
      <AdminHeader title="Dashboard" subtitle="An overview of enquiries, publications and subscribers">
        <Link to="/admin/publications/new" className="btn btn-navy btn-sm"><Icon name="plus" size={16} />New publication</Link>
      </AdminHeader>
      <div className="g4 kpis" style={{ gap: 16 }}>
        <Kpi label="New leads this week" value={newWeek} hint={`${leads.length} total`} icon="plus" />
        <Kpi label="Waiting for reply" value={waiting} hint="Reply within 1 working day" icon="clock" />
        <Kpi label="Converted to clients" value={converted} hint={`${leads.length ? Math.round((converted / leads.length) * 100) : 0}% of all leads`} icon="check" />
        <Kpi label="Active subscribers" value={activeSubs} hint={`${subscribers.filter((s) => new Date(s.at) >= month).length} new this month`} icon="user" />
      </div>

      <div className="row wrap gap-20" style={{ alignItems: 'flex-start' }}>
        <section className="panel" style={{ flex: '999 1 520px', minWidth: 0, overflow: 'hidden' }}>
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

        <div className="stack gap-20" style={{ flex: '1 1 300px', minWidth: 0 }}>
          <VisitorsCard />
          <section className="panel panel-pad stack gap-10">
            <h2 style={{ fontSize: 17 }}>Follow-ups due</h2>
            {dueFollowUps.length === 0
              ? <span className="muted" style={{ fontSize: 14 }}>Nothing due. Set a “Follow up on” date on a lead to see it here.</span>
              : dueFollowUps.map((l) => (
                <Link key={l.id} to={`/admin/leads?id=${l.id}`} className="row gap-10" style={{ textDecoration: 'none', color: 'var(--ink)', fontSize: 14 }}>
                  <span className="avatar avatar-sm">{initials(l.n)}</span>
                  <span className="grow"><b style={{ display: 'block' }}>{l.n}</b><span className="muted" style={{ fontSize: 12 }}>{l.s}</span></span>
                  <span className={`badge ${l.followUp < today ? 'badge-warn' : 'badge-blue'}`}>{l.followUp < today ? 'Overdue' : 'Today'}</span>
                </Link>
              ))}
          </section>
          <section className="panel panel-pad stack gap-12">
            <h2 style={{ fontSize: 17 }}>Leads by source</h2>
            {Object.entries(bySource).map(([src, n]) => (
              <div key={src} className="stack gap-6">
                <span className="row" style={{ justifyContent: 'space-between', fontSize: 14 }}><span>{src}</span><b>{n}</b></span>
                <span style={{ height: 8, borderRadius: 999, background: 'var(--tint)' }}><span style={{ display: 'block', height: '100%', width: `${(n / maxSrc) * 100}%`, borderRadius: 999, background: 'var(--navy)' }} /></span>
              </div>
            ))}
          </section>
          <section className="panel panel-pad stack gap-10">
            <h2 style={{ fontSize: 17 }}>Top services asked about</h2>
            {byService.map(([s, n]) => <span key={s} className="row" style={{ justifyContent: 'space-between', fontSize: 14 }}><span>{s}</span><span className="badge badge-tint">{n}</span></span>)}
          </section>
          <section className="panel panel-pad stack gap-8">
            <h2 style={{ fontSize: 17 }}>Next newsletter</h2>
            {nextSend
              ? <><b>{nextSend.title}</b><span className="muted" style={{ fontSize: 14 }}>Scheduled for {formatDate(nextSend.date)}</span><Link to={`/admin/publications/${nextSend.id}`} style={{ fontSize: 14 }}>Edit</Link></>
              : <span className="muted" style={{ fontSize: 14 }}>Nothing scheduled. <Link to="/admin/publications/new?type=Newsletter">Write one</Link></span>}
          </section>
        </div>
      </div>
    </>
  );
}
