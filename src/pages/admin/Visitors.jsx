import { useEffect, useState } from 'react';
import Icon from '../../components/Icon';
import { AdminHeader } from './AdminLayout';
import { Kpi } from './common';
import { formatDate } from '../../lib/utils';
import { STATS_KEY_STORAGE, byRegion, countryName, fetchVisitorStats, flagUrl } from '../../lib/visitorStats';

const RANGES = [[7, 'Last 7 days'], [30, 'Last 30 days'], [90, 'Last 90 days'], [365, 'Last 12 months']];
const fmt = (n) => Number(n || 0).toLocaleString('en-IN');
const pct = (n, total) => (total ? `${Math.round((n / total) * 100)}%` : '0%');
const shortDate = (d) => formatDate(d, { day: 'numeric', month: 'short' });

export function Flag({ code }) {
  const src = flagUrl(code);
  return src
    ? <img className="flag" src={src} alt="" width="22" height="16" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />
    : <span className="flag flag-empty" aria-hidden="true" />;
}

/* Ranked horizontal bars: one series, one colour, value and share as text (doubles as the table view). */
export function RankedBars({ rows, total, label, compact = false }) {
  const max = Math.max(1, ...rows.map((r) => r.visits));
  return (
    <table className={`rank-table${compact ? ' compact' : ''}`}>
      <thead><tr><th>{label}</th><th className="sr">Share of visits</th><th style={{ textAlign: 'right' }}>Visits</th></tr></thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.key} title={r.title}>
            <td className="rank-name">{r.flag !== undefined && <Flag code={r.flag} />}<span>{r.name}</span></td>
            <td className="rank-bar-cell"><span className="rank-track"><span className="rank-bar" style={{ width: `${Math.max(2, (r.visits / max) * 100)}%` }} /></span></td>
            <td className="rank-val"><b>{fmt(r.visits)}</b><span>{pct(r.visits, total)}</span></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function DailyChart({ daily }) {
  const [hover, setHover] = useState(null);
  const [asTable, setAsTable] = useState(false);
  const max = Math.max(1, ...daily.map((d) => d.visits));
  const top = Math.ceil(max / 10) * 10;
  const h = daily[hover];
  return (
    <section className="panel">
      <div className="panel-head">
        <h2>Visits per day</h2>
        <button type="button" className="chip chip-sm" onClick={() => setAsTable(!asTable)}>{asTable ? 'Show chart' : 'Show table'}</button>
      </div>
      {asTable ? (
        <div className="table-wrap" style={{ maxHeight: 320 }}>
          <table className="table"><thead><tr><th>Date</th><th style={{ textAlign: 'right' }}>Visits</th></tr></thead>
            <tbody>{[...daily].reverse().map((d) => <tr key={d.date}><td>{formatDate(d.date)}</td><td style={{ textAlign: 'right' }} className="tnum">{fmt(d.visits)}</td></tr>)}</tbody>
          </table>
        </div>
      ) : (
        <div className="daily-wrap">
          <div className="daily-axis" aria-hidden="true"><span>{fmt(top)}</span><span>{fmt(top / 2)}</span><span>0</span></div>
          <div className="daily-plot" onMouseLeave={() => setHover(null)}>
            <span className="grid-line" style={{ bottom: '50%' }} /><span className="grid-line" style={{ bottom: '100%' }} />
            {daily.map((d, i) => (
              <span key={d.date} className={`daily-col${hover === i ? ' on' : ''}`} tabIndex={0} aria-label={`${formatDate(d.date)}: ${d.visits} visits`}
                onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)}>
                <span className="daily-bar" style={{ height: `${(d.visits / top) * 100}%` }} />
              </span>
            ))}
            {h && (
              <span className="chart-tip" style={{ left: `${Math.min(85, Math.max(15, ((hover + 0.5) / daily.length) * 100))}%` }}>
                <b>{fmt(h.visits)} visits</b><span>{formatDate(h.date)}</span>
              </span>
            )}
          </div>
          <div className="daily-x" aria-hidden="true"><span>{shortDate(daily[0]?.date)}</span><span>{shortDate(daily[daily.length - 1]?.date)}</span></div>
        </div>
      )}
    </section>
  );
}

function KeyForm({ onSaved }) {
  const [key, setKey] = useState('');
  return (
    <form className="panel panel-pad stack gap-10" onSubmit={(e) => { e.preventDefault(); localStorage.setItem(STATS_KEY_STORAGE, key.trim()); onSaved(); }}>
      <b>Enter the statistics key</b>
      <span className="muted" style={{ fontSize: 14 }}>Live numbers are protected. Enter the <code>STATS_KEY</code> value set in the Vercel project settings. It is saved in this browser only.</span>
      <div className="row wrap gap-8">
        <input className="input input-sm" style={{ flex: '1 1 240px' }} type="password" value={key} onChange={(e) => setKey(e.target.value)} placeholder="Statistics key" aria-label="Statistics key" />
        <button type="submit" className="btn btn-navy btn-sm" disabled={!key.trim()}>Connect</button>
      </div>
    </form>
  );
}

export default function Visitors() {
  const [days, setDays] = useState(30);
  const [state, setState] = useState({ loading: true });
  const [reload, setReload] = useState(0);
  const [allCountries, setAllCountries] = useState(false);

  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true }));
    fetchVisitorStats(days).then((r) => alive && setState({ loading: false, ...r }));
    return () => { alive = false; };
  }, [days, reload]);

  const r = state.report;
  const total = r?.totals.visits || 0;
  const topCountry = r?.countries.find((c) => c.code !== 'XX');
  const regions = r ? byRegion(r.countries) : [];

  return (
    <>
      <AdminHeader title="Visitors" subtitle="Where people visit the website from — by country, region and city" />

      <div className="filter-bar"><div className="chips" role="group" aria-label="Date range">
        {RANGES.map(([n, l]) => <button key={n} type="button" className={`chip${days === n ? ' active' : ''}`} aria-pressed={days === n} onClick={() => setDays(n)}>{l}</button>)}
      </div></div>

      {state.needsKey && <KeyForm onSaved={() => setReload((x) => x + 1)} />}
      {r?.demo && (
        <div className="note row gap-10" style={{ alignItems: 'flex-start', background: 'var(--warn-bg)', color: 'var(--warn)' }}>
          <Icon name="settings" size={18} />
          <span><b>Demo data.</b> {state.reason === 'not-configured'
            ? 'Live tracking is deployed but storage is not connected yet: in Vercel, add Upstash Redis (Storage) and set a STATS_KEY environment variable, then redeploy.'
            : 'Live numbers appear once the site is deployed on Vercel with Upstash Redis connected (see README → Visitor statistics).'}</span>
        </div>
      )}
      {state.error && <div className="note" style={{ color: 'var(--danger)' }}>Could not load live numbers ({state.error}). Showing demo data.</div>}

      {r && (
        <div className="stack gap-20" style={{ opacity: state.loading ? 0.55 : 1, transition: 'opacity .2s' }}>
          <div className="g4 kpis" style={{ gap: 16 }}>
            <Kpi label="Visits" value={fmt(total)} hint={`${shortDate(r.from)} – ${shortDate(r.to)}`} icon="users" />
            <Kpi label="New visitors" value={fmt(r.totals.newVisitors)} hint="Visitors who accepted analytics cookies" icon="user" />
            <Kpi label="Countries" value={fmt(r.totals.countries)} hint={`${fmt(r.totals.pageviews)} page views`} icon="globe" />
            <Kpi label="Top country" value={topCountry ? <span className="row gap-10" style={{ fontSize: 22, lineHeight: 1.25 }}><Flag code={topCountry.code} />{countryName(topCountry.code)}</span> : '—'} hint={topCountry ? `${pct(topCountry.visits, total)} of visits` : 'No visits yet'} icon="target" />
          </div>

          <div className="row wrap gap-20" style={{ alignItems: 'flex-start' }}>
            <section className="panel" style={{ flex: '999 1 520px', minWidth: 0 }}>
              <div className="panel-head">
                <h2>Visits by country</h2>
                {r.countries.length > 10 && <button type="button" className="chip chip-sm" onClick={() => setAllCountries(!allCountries)}>{allCountries ? 'Top 10' : `All ${r.countries.length}`}</button>}
              </div>
              <div className="panel-pad">
                {r.countries.length === 0 ? <p className="muted">No visits in this period yet.</p> : (
                  <RankedBars label="Country" total={total}
                    rows={(allCountries ? r.countries : r.countries.slice(0, 10)).map((c) => ({
                      key: c.code, flag: c.code, name: countryName(c.code), visits: c.visits, title: `${countryName(c.code)}: ${fmt(c.visits)} visits, ${fmt(c.newVisitors)} new visitors`,
                    }))} />
                )}
              </div>
            </section>
            <section className="panel" style={{ flex: '1 1 300px', minWidth: 0 }}>
              <div className="panel-head"><h2>By world region</h2></div>
              <div className="panel-pad">
                {regions.length === 0 ? <p className="muted">No visits yet.</p>
                  : <RankedBars compact label="Region" total={total} rows={regions.map((g) => ({ key: g.region, name: g.region, visits: g.visits }))} />}
              </div>
            </section>
          </div>

          <DailyChart daily={r.daily} />

          <div className="row wrap gap-20" style={{ alignItems: 'flex-start' }}>
            <section className="panel" style={{ flex: '1 1 380px', minWidth: 0, overflow: 'hidden' }}>
              <div className="panel-head"><h2>Top cities</h2></div>
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>City</th><th>Country</th><th style={{ textAlign: 'right' }}>Visits</th></tr></thead>
                  <tbody>
                    {r.cities.length === 0 && <tr><td colSpan={3} className="muted">No visits yet.</td></tr>}
                    {r.cities.slice(0, 12).map((c) => (
                      <tr key={`${c.code}-${c.city}`}>
                        <td><b>{c.city}</b></td>
                        <td><span className="row gap-8"><Flag code={c.code} />{countryName(c.code)}</span></td>
                        <td style={{ textAlign: 'right' }} className="tnum">{fmt(c.visits)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
            <section className="panel" style={{ flex: '1 1 380px', minWidth: 0, overflow: 'hidden' }}>
              <div className="panel-head"><h2>Most visited pages</h2></div>
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Page</th><th style={{ textAlign: 'right' }}>Views</th></tr></thead>
                  <tbody>
                    {r.pages.length === 0 && <tr><td colSpan={2} className="muted">No page views yet.</td></tr>}
                    {r.pages.map((p) => (
                      <tr key={p.path}>
                        <td><a href={p.path} target="_blank" rel="noopener noreferrer" style={{ overflowWrap: 'anywhere' }}>{p.path}</a></td>
                        <td style={{ textAlign: 'right' }} className="tnum">{fmt(p.visits)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
          <p className="muted" style={{ fontSize: 13 }}>
            Location is approximate (from the visitor’s network, worked out by the hosting provider). No IP addresses or personal details are stored — only counts.
            Days are counted in India time.
          </p>
        </div>
      )}
      {!r && state.loading && <p className="muted">Loading…</p>}
    </>
  );
}
