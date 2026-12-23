import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon';
import { AdminHeader } from './AdminLayout';
import { Kpi, StatusBadge, useFlash } from './common';
import { useData } from '../../state/DataContext';
import { downloadCsv, formatDate, isEmail } from '../../lib/utils';

export default function Newsletter() {
  const { publications, subscribers, importSubscribers, setSubscriberStatus } = useData();
  const [q, setQ] = useState('');
  const [flash, setFlash] = useFlash();
  const fileRef = useRef(null);
  const active = subscribers.filter((s) => s.status === 'Active');
  const month = Date.now() - 30 * 86400000;

  // Every publication marked "Also email to subscribers" is a campaign.
  const campaigns = publications.filter((p) => p.email || p.type === 'Newsletter')
    .map((p) => ({ ...p, campaignStatus: p.status === 'Published' ? 'Sent' : p.status }))
    .sort((a, b) => (b.date || '9').localeCompare(a.date || '9'));
  const next = campaigns.filter((c) => c.campaignStatus === 'Scheduled').sort((a, b) => a.date.localeCompare(b.date))[0];

  const shown = useMemo(() => subscribers.filter((s) => !q.trim() || s.email.includes(q.trim().toLowerCase())), [subscribers, q]);

  const onImport = async (file) => {
    if (!file) return;
    const text = await file.text();
    const emails = text.split(/[\s,;]+/).map((x) => x.replace(/^"|"$/g, '')).filter(isEmail);
    if (!emails.length) return setFlash('No email addresses found in that file');
    const added = importSubscribers(emails);
    setFlash(`${added} new subscriber${added === 1 ? '' : 's'} imported`);
    fileRef.current.value = '';
  };

  return (
    <>
      <AdminHeader title="Newsletter" subtitle="Campaigns and subscribers">
        <button type="button" className="btn btn-outline btn-sm" onClick={() => fileRef.current?.click()}>Import subscribers</button>
        <input ref={fileRef} type="file" accept=".csv,.txt" hidden onChange={(e) => onImport(e.target.files[0])} />
        <Link to="/admin/publications/new?type=Newsletter" className="btn btn-navy btn-sm">New newsletter</Link>
      </AdminHeader>
      <div className="g4 kpis" style={{ gap: 16 }}>
        <Kpi label="Active subscribers" value={active.length} hint={`${subscribers.length - active.length} unsubscribed`} icon="user" />
        <Kpi label="Average open rate" value="[N%]" hint="Connect an email service to track" icon="mail" />
        <Kpi label="Next send" value={next ? formatDate(next.date, { day: 'numeric', month: 'short' }) : '—'} hint={next ? 'Scheduled' : 'Nothing scheduled'} icon="calendar" />
        <Kpi label="New this month" value={subscribers.filter((s) => new Date(s.at) >= month).length} hint="Sign-ups and imports" icon="plus" />
      </div>

      <section className="panel" style={{ overflow: 'hidden' }}>
        <div className="panel-head"><h2>Campaigns</h2></div>
        <div className="table-wrap">
          <table className="table rtable" style={{ minWidth: 640 }}>
            <thead><tr><th>Title</th><th>Send date</th><th>Status</th><th>Recipients</th><th>Opened</th></tr></thead>
            <tbody>
              {campaigns.length === 0 && <tr><td colSpan={5} className="muted" style={{ padding: 24 }}>No campaigns yet.</td></tr>}
              {campaigns.map((c) => (
                <tr key={c.id}>
                  <td className="c-main"><Link to={`/admin/publications/${c.id}`} style={{ color: 'var(--ink)', fontWeight: 700, textDecoration: 'none' }}>{c.type === 'Newsletter' ? '' : `${c.type}: `}{c.title}</Link></td>
                  <td className="muted nowrap c-meta">{formatDate(c.date)}</td>
                  <td className="c-end"><StatusBadge s={c.campaignStatus} /></td>
                  <td className="c-meta">{c.campaignStatus === 'Sent' ? `${c.recipients ?? active.length} recipients` : '—'}</td>
                  <td className="c-meta">{c.campaignStatus === 'Sent' ? `${c.opened || '—'} opened` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel" style={{ overflow: 'hidden' }}>
        <div className="panel-head">
          <h2>Subscribers</h2>
          <div className="row wrap gap-8 grow" style={{ justifyContent: 'flex-end' }}>
            <label className="search-pill" style={{ flex: '1 1 200px', maxWidth: 300 }}>
              <Icon name="search" size={16} /><span className="sr">Search subscribers</span>
              <input placeholder="Search email" value={q} onChange={(e) => setQ(e.target.value)} style={{ fontSize: 14, padding: '10px 0' }} />
            </label>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => downloadCsv('subscribers.csv', [['Email', 'Signed up from', 'Date', 'Status'], ...subscribers.map((s) => [s.email, s.from, formatDate(s.at), s.status])])}>Export</button>
          </div>
        </div>
        <div className="table-wrap">
          <table className="table rtable" style={{ minWidth: 600 }}>
            <thead><tr><th>Email</th><th>Signed up from</th><th>Date</th><th>Status</th><th><span className="sr">Action</span></th></tr></thead>
            <tbody>
              {shown.length === 0 && <tr><td colSpan={5} className="muted" style={{ padding: 24 }}>No subscribers match.</td></tr>}
              {shown.map((s) => (
                <tr key={s.email}>
                  <td className="c-main" style={{ overflowWrap: 'anywhere' }}>{s.email}</td>
                  <td className="muted c-meta">{s.from}</td>
                  <td className="muted nowrap c-meta">{formatDate(s.at)}</td>
                  <td className="c-end"><StatusBadge s={s.status} /></td>
                  <td className="c-act" style={{ textAlign: 'right' }}>
                    <button type="button" className="btn btn-outline btn-sm" style={{ padding: '6px 12px', fontSize: 13 }}
                      onClick={() => setSubscriberStatus(s.email, s.status === 'Active' ? 'Unsubscribed' : 'Active')}>
                      {s.status === 'Active' ? 'Unsubscribe' : 'Reactivate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {flash}
    </>
  );
}
