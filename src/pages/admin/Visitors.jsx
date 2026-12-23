import { useEffect, useRef, useState } from 'react';
import Icon from '../../components/Icon';
import { AdminHeader } from './AdminLayout';
import { downloadCsv, formatDate } from '../../lib/utils';
import { STATS_KEY_STORAGE, byRegion, countryName, fetchVisitorStats, flagUrl, regionOf } from '../../lib/visitorStats';

const RANGES = [[7, '7 days'], [30, '30 days'], [90, '90 days'], [365, '12 months']];
const fmt = (n) => Number(n || 0).toLocaleString('en-IN');
const pct = (n, total) => (total ? `${Math.round((n / total) * 100)}%` : '0%');
const shortDate = (d) => formatDate(d, { day: 'numeric', month: 'short' });
const rangeLabel = (r) => (r.days > 60 ? `${formatDate(r.from)} – ${formatDate(r.to)}` : `${shortDate(r.from)} – ${shortDate(r.to)}`);

export function Flag({ code }) {
  const src = flagUrl(code);
  return src
    ? <img className="flag" src={src} alt="" width="22" height="16" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />
    : <span className="flag flag-empty" aria-hidden="true" />;
}

/* Change vs the previous period: arrow + text, so it never relies on colour alone. */
function Delta({ cur, prev, suffix = '' }) {
  if (prev === undefined || prev === null) return null;
  if (!prev) return cur ? <span className="delta up">New{suffix}</span> : null;
  const change = Math.round(((cur - prev) / prev) * 100);
  if (change === 0) return <span className="delta flat">No change{suffix}</span>;
  return <span className={`delta ${change > 0 ? 'up' : 'down'}`}>{change > 0 ? '▲' : '▼'} {Math.abs(change)}%{suffix}</span>;
}

function Stat({ label, icon, value, delta, hint }) {
  return (
    <div className="panel kpi">
      <span className="kpi-head">{label}<span className="kpi-ic"><Icon name={icon} size={16} /></span></span>
      <b className="kpi-value">{value}</b>
      <span className="row wrap gap-8" style={{ fontSize: 12 }}>{delta}<span className="muted">{hint}</span></span>
    </div>
  );
}

/* Ranked horizontal bars: one series, one colour, value and share as text (doubles as the table view). */
export function RankedBars({ rows, total, label, compact = false, selected, onSelect }) {
  const max = Math.max(1, ...rows.map((r) => r.visits));
  return (
    <table className={`rank-table${compact ? ' compact' : ''}${onSelect ? ' selectable' : ''}`}>
      <thead><tr><th>{label}</th><th className="sr">Share of visits</th><th style={{ textAlign: 'right' }}>Visits</th></tr></thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.key} title={r.title} className={selected === r.key ? 'selected' : undefined}
            {...(onSelect ? { tabIndex: 0, role: 'button', 'aria-pressed': selected === r.key, onClick: () => onSelect(r.key), onKeyDown: (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onSelect(r.key)) } : {})}>
            <td className="rank-name">{r.flag !== undefined && <Flag code={r.flag} />}<span>{r.name}</span></td>
            <td className="rank-bar-cell"><span className="rank-track"><span className="rank-bar" style={{ width: `${Math.max(2, (r.visits / max) * 100)}%` }} /></span></td>
            <td className="rank-val"><b>{fmt(r.visits)}</b><span>{pct(r.visits, total)}</span>{r.delta}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// Country names that read with "the" in a sentence ("from the United States").
const WITH_THE = new Set(['US', 'GB', 'AE', 'NL', 'PH', 'CZ', 'BS', 'GM', 'MV', 'DO', 'CF']);
const inSentence = (code) => `${WITH_THE.has(code) ? 'the ' : ''}${countryName(code)}`;

/* One-paragraph plain-English summary of the period. */
function Summary({ r }) {
  const known = r.countries.filter((c) => c.code !== 'XX');
  if (!known.length) return null;
  const total = r.totals.visits;
  const [first, second, third] = known;
  const abroad = known.filter((c) => c.code !== 'IN').reduce((a, c) => a + c.visits, 0);
  const fastest = r.previous && known.filter((c) => c.visits >= total * 0.03 && r.previous.countries[c.code])
    .map((c) => ({ ...c, g: (c.visits - r.previous.countries[c.code]) / r.previous.countries[c.code] }))
    .sort((a, b) => b.g - a.g)[0];
  return (
    <div className="insight">
      <span className="insight-ic"><Icon name="sparkle" size={20} /></span>
      <p>
        Most visits came from <b>{inSentence(first.code)}</b> ({pct(first.visits, total)})
        {second && <>, followed by <b>{inSentence(second.code)}</b>{third && <> and <b>{inSentence(third.code)}</b></>}</>}.{' '}
        <b>{pct(abroad, total)}</b> of visits were from outside India.
        {fastest && fastest.g > 0.05 && <> Fastest growing: <b>{inSentence(fastest.code)}</b>, up {Math.round(fastest.g * 100)}% on the previous period.</>}
      </p>
    </div>
  );
}

function CountryDetail({ r, code, onClose }) {
  const c = r.countries.find((x) => x.code === code);
  if (!c) return null;
  const cities = r.cities.filter((x) => x.code === code);
  const prev = r.previous?.countries[code];
  return <CountryDetailPanel r={r} c={c} code={code} cities={cities} prev={prev} onClose={onClose} />;
}

function CountryDetailPanel({ r, c, code, cities, prev, onClose }) {
  // On narrow screens the panel sits below the long country list, so bring it into view.
  const ref = useRef(null);
  useEffect(() => {
    if (window.innerWidth < 900) ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [code]);
  return (
    <section ref={ref} className="panel country-detail" style={{ scrollMarginTop: 128 }}>
      <div className="panel-head">
        <span className="row gap-10"><Flag code={code} /><h2>{countryName(code)}</h2></span>
        <button type="button" className="icon-btn" style={{ width: 34, height: 34, flexBasis: 34 }} onClick={onClose} aria-label="Close country details"><Icon name="close" size={16} /></button>
      </div>
      <div className="panel-pad stack gap-16">
        <div className="detail-stats">
          <span><b>{fmt(c.visits)}</b>Visits</span>
          <span><b>{pct(c.visits, r.totals.visits)}</b>Share</span>
          <span><b>{fmt(c.newVisitors)}</b>New visitors</span>
        </div>
        <span className="row wrap gap-8" style={{ fontSize: 13 }}><Delta cur={c.visits} prev={prev ?? (r.previous ? 0 : null)} /><span className="muted">{r.previous ? 'vs previous period' : regionOf(code)}</span></span>
        <div className="stack gap-6">
          <b style={{ fontSize: 14 }}>Top cities</b>
          {cities.length === 0 ? <span className="muted" style={{ fontSize: 14 }}>No city data.</span>
            : <RankedBars compact label="City" total={c.visits} rows={cities.slice(0, 8).map((x) => ({ key: x.city, name: x.city, visits: x.visits }))} />}
        </div>
      </div>
    </section>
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
        <span className="stack gap-6"><h2>Visits per day</h2><span className="muted" style={{ fontSize: 13 }}>Average {fmt(Math.round(daily.reduce((a, d) => a + d.visits, 0) / Math.max(1, daily.length)))} a day</span></span>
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

/* True on phone-width screens, kept in sync with resizes/rotation. */
function useNarrow(q = '(max-width: 700px)') {
  const [m, setM] = useState(() => window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setM(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [q]);
  return m;
}

function MoreButton({ open, total, shown, onClick, noun }) {
  if (total <= shown && !open) return null;
  return (
    <button type="button" className="more-btn" onClick={onClick} aria-expanded={open}>
      {open ? 'Show fewer' : `Show all ${total} ${noun}`}<span style={{ display: 'inline-flex', transform: `rotate(${open ? 90 : -90}deg)` }}><Icon name="back" size={14} /></span>
    </button>
  );
}

const JUMPS = [['vis-countries', 'Countries'], ['vis-regions', 'Regions'], ['vis-daily', 'Per day'], ['vis-cities', 'Cities'], ['vis-pages', 'Pages']];

export default function Visitors() {
  const narrow = useNarrow();
  const [more, setMore] = useState({});
  const toggle = (k) => setMore((m) => ({ ...m, [k]: !m[k] }));
  const [days, setDays] = useState(30);
  const [state, setState] = useState({ loading: true });
  const [reload, setReload] = useState(0);
  const [allCountries, setAllCountries] = useState(false);
  const [country, setCountry] = useState(null);

  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true }));
    fetchVisitorStats(days).then((x) => alive && setState({ loading: false, at: new Date(), ...x }));
    return () => { alive = false; };
  }, [days, reload]);

  const r = state.report;
  const total = r?.totals.visits || 0;
  const prev = r?.previous;
  const known = r ? r.countries.filter((c) => c.code !== 'XX') : [];
  const topCountry = known[0];
  const abroad = known.filter((c) => c.code !== 'IN').reduce((a, c) => a + c.visits, 0);
  const regions = r ? byRegion(r.countries) : [];
  const vsPrev = prev ? ` vs previous ${RANGES.find(([n]) => n === days)?.[1] || 'period'}` : '';

  const exportCsv = () => downloadCsv(`visitors-${r.from}-to-${r.to}.csv`, [
    ['Country', 'Code', 'Region', 'Visits', 'Share', 'New visitors', 'Previous period visits'],
    ...r.countries.map((c) => [countryName(c.code), c.code, regionOf(c.code), c.visits, pct(c.visits, total), c.newVisitors, prev?.countries[c.code] ?? '']),
    [],
    ['City', 'Country', 'Visits'],
    ...r.cities.map((c) => [c.city, countryName(c.code), c.visits]),
  ]);

  return (
    <>
      <AdminHeader title="Visitors" subtitle="Where people visit the website from — by country, region and city" />

      <div className="vis-toolbar">
        <div className="seg" role="group" aria-label="Date range">
          {RANGES.map(([n, l]) => <button key={n} type="button" className={days === n ? 'on' : ''} aria-pressed={days === n} onClick={() => { setDays(n); setCountry(null); }}>{l}</button>)}
        </div>
        <span className="vis-meta">
          <span>{r ? rangeLabel(r) : ''}</span>
          {state.at && <span>Updated {state.at.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</span>}
        </span>
        <span className="vis-actions">
          <button type="button" className="btn btn-outline btn-sm" onClick={() => setReload((x) => x + 1)} disabled={state.loading} aria-label="Refresh" title="Refresh"><Icon name="clock" size={15} /><span className="btn-label">Refresh</span></button>
          <button type="button" className="btn btn-navy btn-sm" onClick={exportCsv} disabled={!r} aria-label="Export CSV" title="Export CSV"><Icon name="upload" size={15} /><span className="btn-label">Export CSV</span></button>
        </span>
      </div>

      {state.needsKey && <KeyForm onSaved={() => setReload((x) => x + 1)} />}
      {r?.demo && (
        <div className="note row gap-10" style={{ alignItems: 'flex-start', background: 'var(--warn-bg)', color: 'var(--warn)' }}>
          <Icon name="settings" size={18} />
          <span><b>Demo data.</b> {state.reason === 'not-configured'
            ? 'Tracking is live but storage is not connected yet: in Vercel, add Upstash Redis (Storage) and a STATS_KEY environment variable, then redeploy.'
            : 'Real numbers appear once the site is deployed on Vercel with Upstash Redis connected (README → Visitor statistics).'}</span>
        </div>
      )}
      {state.error && <div className="note" style={{ color: 'var(--danger)' }}>Could not load live numbers ({state.error}). Showing demo data.</div>}

      {r && (
        <div className="stack gap-20" style={{ opacity: state.loading ? 0.55 : 1, transition: 'opacity .2s' }}>
          <Summary r={r} />
          {narrow && (
            <nav className="vis-jump" aria-label="Jump to section">
              {JUMPS.map(([id, label]) => <button key={id} type="button" onClick={() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>{label}</button>)}
            </nav>
          )}

          <div className="g4 kpis" style={{ gap: 16 }}>
            <Stat label="Visits" icon="users" value={fmt(total)} delta={<Delta cur={total} prev={prev?.totals.visits} />} hint={vsPrev ? vsPrev.trim() : `${fmt(r.totals.pageviews)} page views`} />
            <Stat label="New visitors" icon="user" value={fmt(r.totals.newVisitors)} delta={<Delta cur={r.totals.newVisitors} prev={prev?.totals.newVisitors} />} hint="who accepted analytics cookies" />
            <Stat label="From outside India" icon="globe" value={pct(abroad, total)} hint={`${fmt(abroad)} visits · ${fmt(r.totals.countries)} countries`} />
            <Stat label="Top country" icon="target"
              value={topCountry ? <span className="kpi-country"><Flag code={topCountry.code} /><span>{countryName(topCountry.code)}</span></span> : '—'}
              hint={topCountry ? `${pct(topCountry.visits, total)} of visits` : 'No visits yet'} />
          </div>

          <div className="row wrap gap-20" style={{ alignItems: 'flex-start' }}>
            <section className="panel vis-sec" id="vis-countries" style={{ flex: '999 1 520px', minWidth: 0 }}>
              <div className="panel-head">
                <span className="stack gap-6"><h2>Visits by country</h2><span className="muted" style={{ fontSize: 13 }}>Select a country to see its cities{prev ? ' · change vs previous period' : ''}</span></span>
                {!narrow && r.countries.length > 10 && <button type="button" className="chip chip-sm" onClick={() => setAllCountries(!allCountries)}>{allCountries ? 'Top 10' : `All ${r.countries.length}`}</button>}
              </div>
              <div className="panel-pad">
                {r.countries.length === 0 ? <p className="muted">No visits in this period yet. They appear here within a minute of someone opening the site.</p> : (
                  <RankedBars label="Country" total={total} selected={country} onSelect={(c) => setCountry(country === c ? null : c)}
                    rows={(narrow ? (more.countries ? r.countries : r.countries.slice(0, 5)) : allCountries ? r.countries : r.countries.slice(0, 10)).map((c) => ({
                      key: c.code, flag: c.code, name: countryName(c.code), visits: c.visits,
                      delta: prev ? <Delta cur={c.visits} prev={prev.countries[c.code] || 0} /> : null,
                      title: `${countryName(c.code)}: ${fmt(c.visits)} visits, ${fmt(c.newVisitors)} new visitors`,
                    }))} />
                )}
                {narrow && <MoreButton open={!!more.countries} total={r.countries.length} shown={5} noun="countries" onClick={() => toggle('countries')} />}
              </div>
            </section>
            <div className="stack gap-20" style={{ flex: '1 1 320px', minWidth: 0 }}>
              {country && <CountryDetail r={r} code={country} onClose={() => setCountry(null)} />}
              <section className="panel vis-sec" id="vis-regions">
                <div className="panel-head"><h2>By world region</h2></div>
                <div className="panel-pad">
                  {regions.length === 0 ? <p className="muted">No visits yet.</p>
                    : <RankedBars compact label="Region" total={total} rows={regions.map((g) => ({ key: g.region, name: g.region, visits: g.visits }))} />}
                </div>
              </section>
            </div>
          </div>

          <div id="vis-daily" className="vis-sec"><DailyChart daily={r.daily} /></div>

          <div className="row wrap gap-20" style={{ alignItems: 'flex-start' }}>
            <section className="panel vis-sec" id="vis-cities" style={{ flex: '1 1 380px', minWidth: 0, overflow: 'hidden' }}>
              <div className="panel-head"><h2>Top cities</h2></div>
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>City</th><th className="hide-sm">Country</th><th style={{ textAlign: 'right' }}>Visits</th></tr></thead>
                  <tbody>
                    {r.cities.length === 0 && <tr><td colSpan={3} className="muted">No visits yet.</td></tr>}
                    {r.cities.slice(0, narrow && !more.cities ? 6 : 12).map((c) => (
                      <tr key={`${c.code}-${c.city}`}>
                        <td><span className="row gap-8">{narrow && <Flag code={c.code} />}<span className="stack" style={{ gap: 0 }}><b>{c.city}</b>{narrow && <span className="muted" style={{ fontSize: 12 }}>{countryName(c.code)}</span>}</span></span></td>
                        <td className="hide-sm"><span className="row gap-8"><Flag code={c.code} />{countryName(c.code)}</span></td>
                        <td style={{ textAlign: 'right' }} className="tnum">{fmt(c.visits)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {narrow && <MoreButton open={!!more.cities} total={Math.min(12, r.cities.length)} shown={6} noun="cities" onClick={() => toggle('cities')} />}
            </section>
            <section className="panel vis-sec" id="vis-pages" style={{ flex: '1 1 380px', minWidth: 0, overflow: 'hidden' }}>
              <div className="panel-head"><h2>Most visited pages</h2></div>
              <div className="table-wrap">
                <table className="table">
                  <thead><tr><th>Page</th><th style={{ textAlign: 'right' }}>Views</th></tr></thead>
                  <tbody>
                    {r.pages.length === 0 && <tr><td colSpan={2} className="muted">No page views yet.</td></tr>}
                    {r.pages.slice(0, narrow && !more.pages ? 5 : undefined).map((p) => (
                      <tr key={p.path}>
                        <td><a href={p.path} target="_blank" rel="noopener noreferrer" style={{ overflowWrap: 'anywhere' }}>{p.path}</a></td>
                        <td style={{ textAlign: 'right' }} className="tnum">{fmt(p.visits)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {narrow && <MoreButton open={!!more.pages} total={r.pages.length} shown={5} noun="pages" onClick={() => toggle('pages')} />}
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
