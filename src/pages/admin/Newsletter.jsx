import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../../components/Icon';
import { AdminHeader } from './AdminLayout';
import { StatusBadge, useFlash } from './common';
import { RankedBars } from './Visitors';
import { isLive, problems } from './PublicationsAdmin';
import { useData } from '../../state/DataContext';
import { coverFor, downloadCsv, formatDate, isEmail } from '../../lib/utils';

const DAY = 86400000;
const short = (ms) => formatDate(new Date(ms).toISOString(), { day: 'numeric', month: 'short' });
const inDays = (iso) => Math.ceil((new Date(iso).getTime() - Date.now()) / DAY);

/* New sign-ups per week, last 12 weeks — one series, so one colour, with a hover tooltip. */
function SignupChart({ subscribers }) {
  const [hover, setHover] = useState(null);
  const now = Date.now();
  const weeks = Array.from({ length: 12 }, (_, i) => {
    const end = now - (11 - i) * 7 * DAY;
    const start = end - 7 * DAY;
    return { start, end, n: subscribers.filter((s) => { const t = new Date(s.at).getTime(); return t > start && t <= end; }).length };
  });
  const top = Math.max(4, Math.ceil(Math.max(...weeks.map((w) => w.n)) / 2) * 2);
  const h = weeks[hover];
  const label = (w) => `${short(w.start + DAY)} – ${short(w.end)}`;
  return (
    <section className="panel" style={{ flex: '999 1 420px', minWidth: 0 }}>
      <div className="panel-head">
        <span className="stack gap-6"><h2>New subscribers per week</h2><span className="muted" style={{ fontSize: 13 }}>Last 12 weeks · {weeks.reduce((a, w) => a + w.n, 0)} sign-ups and imports</span></span>
      </div>
      <div className="daily-wrap" style={{ gridTemplateRows: '150px auto' }}>
        <div className="daily-axis" aria-hidden="true"><span>{top}</span><span>{Math.round(top / 2)}</span><span>0</span></div>
        <div className="daily-plot weekly" onMouseLeave={() => setHover(null)}>
          <span className="grid-line" style={{ bottom: '50%' }} /><span className="grid-line" style={{ bottom: '100%' }} />
          {weeks.map((w, i) => (
            <span key={w.start} className={`daily-col${hover === i ? ' on' : ''}${i === weeks.length - 1 ? ' current' : ''}`} tabIndex={0}
              aria-label={`${label(w)}: ${w.n} new subscribers`} onMouseEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)}>
              <span className="daily-bar" style={{ height: `${(w.n / top) * 100}%` }} />
            </span>
          ))}
          {h && <span className="chart-tip" style={{ left: `${Math.min(85, Math.max(15, ((hover + 0.5) / weeks.length) * 100))}%` }}><b>{h.n} new subscriber{h.n === 1 ? '' : 's'}</b><span>{label(h)}</span></span>}
        </div>
        <div className="daily-x" aria-hidden="true"><span>12 weeks ago</span><span>This week</span></div>
      </div>
    </section>
  );
}

export default function Newsletter() {
  const { publications, subscribers, subscribe, importSubscribers, setSubscriberStatus, savePublication } = useData();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [subView, setSubView] = useState('Active');
  const [src, setSrc] = useState('All');
  const [campView, setCampView] = useState('Upcoming');
  const [newEmail, setNewEmail] = useState('');
  const [addErr, setAddErr] = useState('');
  const [flash, setFlash] = useFlash();
  const fileRef = useRef(null);

  const active = subscribers.filter((s) => s.status === 'Active');
  const since = (days) => subscribers.filter((s) => Date.now() - new Date(s.at).getTime() <= days * DAY);
  const new30 = since(30).length;
  const activeMonthAgo = subscribers.filter((s) => s.status === 'Active' && Date.now() - new Date(s.at).getTime() > 30 * DAY).length;

  // Every newsletter, and every publication marked "Send to newsletter subscribers", is a campaign.
  const campaigns = publications.filter((p) => p.email || p.type === 'Newsletter').map((p) => ({
    ...p, state: isLive(p) ? 'Sent' : p.status === 'Scheduled' ? 'Upcoming' : 'Draft',
  }));
  const upcoming = campaigns.filter((c) => c.state === 'Upcoming').sort((a, b) => a.date.localeCompare(b.date));
  const next = upcoming[0];
  const nextIssues = next ? problems(next) : [];
  const lastSent = campaigns.filter((c) => c.state === 'Sent').sort((a, b) => b.date.localeCompare(a.date))[0];
  const CAMP_VIEWS = ['Upcoming', 'Draft', 'Sent', 'All'];
  const campRows = campaigns
    .filter((c) => campView === 'All' || c.state === campView)
    .sort((a, b) => (campView === 'Upcoming' ? (a.date || '').localeCompare(b.date || '') : (b.date || b.updatedAt || '').localeCompare(a.date || a.updatedAt || '')));

  const sources = [...new Set(subscribers.map((s) => s.from))];
  const bySource = sources.map((s) => ({ key: s, name: s, visits: active.filter((x) => x.from === s).length })).filter((r) => r.visits).sort((a, b) => b.visits - a.visits);

  const shown = useMemo(() => {
    const query = q.trim().toLowerCase();
    return subscribers
      .filter((s) => subView === 'All' || s.status === subView)
      .filter((s) => src === 'All' || s.from === src)
      .filter((s) => !query || s.email.includes(query))
      .sort((a, b) => b.at.localeCompare(a.at));
  }, [subscribers, subView, src, q]);

  const onImport = async (file) => {
    if (!file) return;
    const text = await file.text();
    const emails = text.split(/[\s,;]+/).map((x) => x.replace(/^"|"$/g, '')).filter(isEmail);
    fileRef.current.value = '';
    if (!emails.length) return setFlash('No email addresses found in that file');
    const added = importSubscribers(emails);
    setFlash(added ? `${added} new subscriber${added === 1 ? '' : 's'} imported${emails.length > added ? ` · ${emails.length - added} already on the list` : ''}` : 'Everyone in that file is already on the list');
    return undefined;
  };

  const addOne = (e) => {
    e.preventDefault();
    if (!isEmail(newEmail.trim())) return setAddErr('Please enter a valid email address.');
    const r = subscribe(newEmail, 'Added by admin');
    setAddErr(''); setNewEmail('');
    setFlash(r === 'exists' ? 'Already subscribed' : 'Subscriber added');
    return undefined;
  };

  const copyEmails = () => {
    const list = shown.filter((s) => s.status === 'Active').map((s) => s.email).join(', ');
    if (!list) return setFlash('No active subscribers in this list');
    navigator.clipboard?.writeText(list).then(() => setFlash(`${list.split(', ').length} emails copied — paste into Bcc`), () => setFlash('Could not copy — use Export instead'));
    return undefined;
  };

  const nextIssue = (c) => {
    const id = savePublication({ ...c, id: undefined, state: undefined, title: `Copy of ${c.title}`, status: 'Draft', date: '', updatedAt: undefined });
    navigate(`/admin/publications/${id}`);
  };

  return (
    <>
      <AdminHeader title="Newsletter" subtitle="Campaigns and subscribers">
        <button type="button" className="btn btn-outline btn-sm export-btn" onClick={() => fileRef.current?.click()} aria-label="Import subscribers" title="Import subscribers (CSV or text file)"><Icon name="upload" size={15} /><span className="btn-label">Import</span></button>
        <input ref={fileRef} type="file" accept=".csv,.txt" hidden onChange={(e) => onImport(e.target.files[0])} />
        <Link to="/admin/publications/new?type=Newsletter" className="btn btn-navy btn-sm"><Icon name="plus" size={15} />New newsletter</Link>
      </AdminHeader>

      <div className={`insight${!next || nextIssues.length ? '' : ' calm'}`}>
        <span className="insight-ic"><Icon name={next ? 'calendar' : 'mail'} size={20} /></span>
        <p className="grow">
          {next ? (
            <>Next newsletter <b>“{next.title}”</b> goes out <b>{inDays(next.date) <= 1 ? 'tomorrow' : `in ${inDays(next.date)} days`}</b> ({formatDate(next.date)}) to <b>{active.length} subscriber{active.length === 1 ? '' : 's'}</b>.
              {nextIssues.length ? <> It still needs: <b>{nextIssues.map((i) => ({ Title: 'a real title', 'Placeholder text': 'its body text', Summary: 'a summary' }[i] || i)).join(' and ')}</b>.</> : <> It is ready.</>}</>
          ) : (
            <>Nothing is scheduled. {lastSent ? <>The last one went out on <b>{formatDate(lastSent.date)}</b>. </> : null}A regular monthly issue keeps {active.length} subscriber{active.length === 1 ? '' : 's'} engaged.</>
          )}
        </p>
        {next
          ? <Link to={`/admin/publications/${next.id}`} className="btn btn-white btn-sm">{nextIssues.length ? 'Finish it' : 'Open'}</Link>
          : <Link to="/admin/publications/new?type=Newsletter" className="btn btn-white btn-sm">Write one</Link>}
      </div>

      <div className="g4 kpis lead-kpis" style={{ gap: 16 }}>
        {[
          ['Active subscribers', active.length, `${active.length - activeMonthAgo >= 0 ? '+' : ''}${active.length - activeMonthAgo} vs 30 days ago`, 'users', () => setSubView('Active')],
          ['New in the last 30 days', new30, `${since(7).length} this week`, 'plus', () => setSubView('All')],
          ['Next send', next ? formatDate(next.date, { day: 'numeric', month: 'short' }) : '—', next ? `In ${inDays(next.date)} days` : 'Nothing scheduled', 'calendar', () => setCampView('Upcoming')],
          ['Unsubscribed', subscribers.length - active.length, `${subscribers.length ? Math.round(((subscribers.length - active.length) / subscribers.length) * 100) : 0}% of everyone who signed up`, 'minus', () => setSubView('Unsubscribed')],
        ].map(([label, value, hint, icon, go]) => (
          <button key={label} type="button" className="panel kpi kpi-link kpi-btn" onClick={() => { go(); document.getElementById(icon === 'calendar' ? 'campaigns' : 'subscribers')?.scrollIntoView({ behavior: 'smooth' }); }}>
            <span className="kpi-head">{label}<span className="kpi-ic"><Icon name={icon} size={16} /></span></span>
            <b className="kpi-value">{value}</b>
            <span className="muted" style={{ fontSize: 12 }}>{hint}</span>
          </button>
        ))}
      </div>

      <div className="row wrap gap-20 nl-charts" style={{ alignItems: 'stretch' }}>
        <SignupChart subscribers={subscribers} />
        <section className="panel" style={{ flex: '1 1 300px', minWidth: 0 }}>
          <div className="panel-head"><span className="stack gap-6"><h2>Where subscribers sign up</h2><span className="muted" style={{ fontSize: 13 }}>Active subscribers by source</span></span></div>
          <div style={{ padding: '0 20px 16px' }}>
            {bySource.length ? <RankedBars compact label="Source" total={active.length} rows={bySource} selected={src} onSelect={(k) => { setSrc(src === k ? 'All' : k); document.getElementById('subscribers')?.scrollIntoView({ behavior: 'smooth' }); }} />
              : <p className="muted">No active subscribers yet.</p>}
          </div>
        </section>
      </div>

      <section className="panel" style={{ overflow: 'hidden' }} id="campaigns">
        <div className="panel-head"><h2>Campaigns</h2></div>
        <div className="lead-tabs" role="tablist" aria-label="Campaigns">
          {CAMP_VIEWS.map((v) => (
            <button key={v} type="button" role="tab" aria-selected={campView === v} className={campView === v ? 'on' : ''} onClick={() => setCampView(v)}>
              {v === 'Draft' ? 'Drafts' : v}<span className="cnt">{v === 'All' ? campaigns.length : campaigns.filter((c) => c.state === v).length}</span>
            </button>
          ))}
        </div>
        <ul className="pub-list">
          {campRows.length === 0 && (
            <li className="pub-empty"><span className="muted">{campView === 'Upcoming' ? 'No newsletter is scheduled.' : 'Nothing here yet.'}</span>
              <Link to="/admin/publications/new?type=Newsletter" className="btn btn-navy btn-sm"><Icon name="plus" size={15} />New newsletter</Link></li>
          )}
          {campRows.map((c) => {
            const issues = problems(c);
            return (
              <li key={c.id} className="pub-row">
                <Link to={`/admin/publications/${c.id}`} className="pub-row-main">
                  <span className="pub-row-thumb" style={{ backgroundImage: `url(${coverFor(c)})` }} aria-hidden="true" />
                  <span className="stack grow" style={{ gap: 4, minWidth: 0 }}>
                    <span className="row wrap gap-6 pub-row-meta"><span className="badge badge-tint">{c.type}</span><span className="show-sm"><StatusBadge s={c.state === 'Sent' ? 'Sent' : c.state === 'Upcoming' ? 'Scheduled' : 'Draft'} /></span></span>
                    <b className="pub-row-title">{c.title}</b>
                    <span className="row wrap gap-6 pub-row-foot">
                      <span className="muted">
                        {c.state === 'Sent' && `Sent ${formatDate(c.date)}${c.recipients ? ` to ${c.recipients}` : ''}`}
                        {c.state === 'Upcoming' && `Sends ${formatDate(c.date)} · in ${inDays(c.date)} days · ${active.length} recipients`}
                        {c.state === 'Draft' && 'No send date yet'}
                      </span>
                      {c.state !== 'Sent' && issues.length > 0 && <span className="badge badge-warn">To finish: {issues.join(', ')}</span>}
                      {c.state !== 'Sent' && issues.length === 0 && <span className="badge badge-ok"><Icon name="check" size={12} />Ready</span>}
                    </span>
                  </span>
                </Link>
                <span className="pub-row-side">
                  <StatusBadge s={c.state === 'Sent' ? 'Sent' : c.state === 'Upcoming' ? 'Scheduled' : 'Draft'} />
                  <span className="row gap-6">
                    {c.state === 'Sent' && <a href={`/publications/${c.id}`} target="_blank" rel="noopener noreferrer" className="icon-btn pub-act" title="View on website" aria-label={`View ${c.title} on the website`}><Icon name="external" size={15} /></a>}
                    <Link to={`/admin/publications/${c.id}`} className="icon-btn pub-act" title="Edit" aria-label={`Edit ${c.title}`}><Icon name="edit" size={15} /></Link>
                    <button type="button" className="icon-btn pub-act" onClick={() => nextIssue(c)} title="Use as template for a new issue" aria-label={`Copy ${c.title} as a new issue`}><Icon name="doc" size={15} /></button>
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="panel" style={{ overflow: 'hidden' }} id="subscribers">
        <div className="panel-head">
          <h2>Subscribers</h2>
          <form className="row gap-8 add-sub" onSubmit={addOne}>
            <input className="input input-sm" type="email" placeholder="Add an email address" value={newEmail} onChange={(e) => { setNewEmail(e.target.value); setAddErr(''); }} aria-label="Email address to add" aria-invalid={!!addErr} />
            <button type="submit" className="btn btn-outline btn-sm"><Icon name="plus" size={15} />Add</button>
          </form>
        </div>
        {addErr && <p className="error-text" style={{ padding: '0 20px 10px' }}>{addErr}</p>}
        <div className="lead-tabs" role="tablist" aria-label="Subscriber status">
          {['Active', 'Unsubscribed', 'All'].map((v) => (
            <button key={v} type="button" role="tab" aria-selected={subView === v} className={subView === v ? 'on' : ''} onClick={() => setSubView(v)}>
              {v}<span className="cnt">{v === 'All' ? subscribers.length : subscribers.filter((s) => s.status === v).length}</span>
            </button>
          ))}
        </div>
        <div className="lead-filters">
          <label className="search-pill" style={{ flex: '1 1 220px' }}>
            <Icon name="search" size={16} /><span className="sr">Search subscribers</span>
            <input placeholder="Search email" value={q} onChange={(e) => setQ(e.target.value)} style={{ fontSize: 14, padding: '10px 0' }} />
          </label>
          <select className="input input-sm" value={src} onChange={(e) => setSrc(e.target.value)} aria-label="Signed up from">
            <option value="All">All sources</option>{sources.map((s) => <option key={s}>{s}</option>)}
          </select>
          <span className="nl-tools">
          <button type="button" className="btn btn-outline btn-sm" onClick={copyEmails} title="Copy active emails to paste into Bcc"><Icon name="mail" size={15} />Copy emails</button>
          <button type="button" className="btn btn-outline btn-sm" onClick={() => downloadCsv('subscribers.csv', [['Email', 'Signed up from', 'Date', 'Status'], ...shown.map((s) => [s.email, s.from, formatDate(s.at), s.status])])}><Icon name="upload" size={15} />Export {shown.length}</button>
          </span>
        </div>
        <div className="table-wrap">
          <table className={`table table-compact rtable${subView === 'All' ? '' : ' one-status'}`}>
            <thead><tr><th>Email</th><th>Signed up from</th><th>Date</th><th>Status</th><th><span className="sr">Action</span></th></tr></thead>
            <tbody>
              {shown.length === 0 && (
                <tr><td colSpan={5} style={{ padding: 24 }}>
                  <span className="stack gap-10" style={{ alignItems: 'flex-start' }}>
                    <span className="muted">{subscribers.length ? 'No subscribers match.' : 'No subscribers yet. Sign-ups from the website footer, chatbot and publications page appear here.'}</span>
                    {(q || src !== 'All' || subView !== 'All') && subscribers.length > 0 && <button type="button" className="btn btn-outline btn-sm" onClick={() => { setQ(''); setSrc('All'); setSubView('All'); }}>Clear filters</button>}
                  </span>
                </td></tr>
              )}
              {shown.map((s) => (
                <tr key={s.email} className="nl-sub">
                  <td className="c-main"><span className="row gap-10"><span className="avatar avatar-sm">{s.email[0].toUpperCase()}</span><b className="sub-email">{s.email.split('@')[0]}<wbr />@{s.email.split('@').slice(1).join('@')}</b></span></td>
                  <td className="c-meta c-indent"><span className="badge badge-tint">{s.from}</span></td>
                  <td className="muted nowrap c-meta">{formatDate(s.at)}</td>
                  <td className="c-end"><StatusBadge s={s.status} /></td>
                  <td className="c-act" style={{ textAlign: 'right' }}>
                    <button type="button" className="btn btn-outline btn-sm" style={{ padding: '6px 12px', fontSize: 13 }}
                      onClick={() => { setSubscriberStatus(s.email, s.status === 'Active' ? 'Unsubscribed' : 'Active'); setFlash(s.status === 'Active' ? 'Unsubscribed' : 'Reactivated'); }}>
                      {s.status === 'Active' ? 'Unsubscribe' : 'Reactivate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted lead-foot">{shown.length} of {subscribers.length} subscribers · Copy emails or Export to send from your own email account.</p>
      </section>
      {flash}
    </>
  );
}
