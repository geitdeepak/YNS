import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Icon from '../../components/Icon';
import { AdminHeader } from './AdminLayout';
import { Kpi, LEAD_STATUSES, StatusBadge, useFlash } from './common';
import { useData } from '../../state/DataContext';
import { downloadCsv, initials, telHref, timeAgo, waHref } from '../../lib/utils';

const SOURCES = ['All', 'Website form', 'Chatbot', 'WhatsApp', 'Newsletter', 'Data rights form'];

const pickFields = (l) => ({ assignee: l.assignee || '', st: l.st, note: l.note || '', followUp: l.followUp || '' });

function LeadDetail({ lead, lawyers, onSave, onDelete, sheet, onClose }) {
  const [draft, setDraft] = useState(() => pickFields(lead));
  useEffect(() => setDraft(pickFields(lead)), [lead]);
  const dirty = Object.entries(pickFields(lead)).some(([k, v]) => draft[k] !== v);

  // Lock page scroll while the full-screen sheet is open on phones.
  useEffect(() => {
    if (!sheet) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    if (window.innerWidth <= 960) document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [sheet, onClose]);

  return (
    <aside aria-label="Lead details" className={`panel stack gap-12 lead-detail${sheet ? ' sheet' : ''}`} id="lead-detail">
      <button type="button" className="btn btn-outline btn-sm sheet-close" style={{ alignSelf: 'flex-start' }} onClick={onClose}>
        <span style={{ display: 'inline-flex', transform: 'rotate(180deg)' }}><Icon name="arrow" size={15} /></span>All leads
      </button>
      <div className="row gap-12">
        <span className="avatar" style={{ width: 48, height: 48, flexBasis: 48 }}>{initials(lead.n)}</span>
        <div className="grow"><h2 style={{ fontSize: 20, fontWeight: 700, overflowWrap: 'anywhere' }}>{lead.n}</h2><p className="muted" style={{ fontSize: 13 }}>{lead.src} · {timeAgo(lead.at)}</p></div>
        <StatusBadge s={lead.st} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10, fontSize: 14 }}>
        <div style={{ background: 'var(--soft)', borderRadius: 16, padding: '10px 12px' }}><p className="muted" style={{ fontSize: 12 }}>Phone</p><b style={{ overflowWrap: 'anywhere' }}>{lead.p || '—'}</b></div>
        <div style={{ background: 'var(--soft)', borderRadius: 16, padding: '10px 12px' }}><p className="muted" style={{ fontSize: 12 }}>Service</p><b>{lead.s}</b></div>
        {lead.e && <div style={{ background: 'var(--soft)', borderRadius: 16, padding: '10px 12px', gridColumn: '1 / -1' }}><p className="muted" style={{ fontSize: 12 }}>Email</p><b style={{ overflowWrap: 'anywhere' }}>{lead.e}</b></div>}
      </div>
      <div className="card" style={{ borderRadius: 16, padding: 14, fontSize: 14, lineHeight: 1.55 }}>
        <p className="muted" style={{ fontSize: 12, marginBottom: 4 }}>Message</p>{lead.m || '—'}
        {lead.booking && <p style={{ marginTop: 8 }}><span className="badge badge-tint">Booking: {lead.booking.meeting} · {lead.booking.date} · {lead.booking.time} IST</span></p>}
      </div>
      <div className="g3" style={{ gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: 8 }}>
        <a href={lead.p ? telHref(lead.p) : undefined} aria-disabled={!lead.p} className="btn btn-navy btn-sm" style={!lead.p ? { opacity: 0.5, pointerEvents: 'none' } : undefined}>Call</a>
        <a href={lead.p ? waHref(lead.p, `Hello ${lead.n}, this is Y&S Legal about your ${lead.s} enquiry.`) : undefined} target="_blank" rel="noopener noreferrer" className="btn btn-wa btn-sm" style={!lead.p ? { opacity: 0.5, pointerEvents: 'none' } : undefined}>WhatsApp</a>
        <a href={lead.e ? `mailto:${lead.e}?subject=${encodeURIComponent(`Your ${lead.s} enquiry — Y&S Legal`)}` : undefined} className="btn btn-outline btn-sm" style={!lead.e ? { opacity: 0.5, pointerEvents: 'none' } : undefined}>Email</a>
      </div>
      <label className="field"><span>Assign to</span>
        <select className="input input-sm" value={draft.assignee} onChange={(e) => setDraft({ ...draft, assignee: e.target.value })}>
          <option value="">Unassigned</option>
          {lawyers.map((l) => <option key={l}>{l}</option>)}
        </select>
      </label>
      <label className="field"><span>Status</span>
        <select className="input input-sm" value={draft.st} onChange={(e) => setDraft({ ...draft, st: e.target.value })}>{LEAD_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
      </label>
      <label className="field"><span>Follow up on</span>
        <input type="date" className="input input-sm" value={draft.followUp} onChange={(e) => setDraft({ ...draft, followUp: e.target.value })} />
      </label>
      <label className="field"><span>Internal note</span>
        <textarea className="input input-sm" rows={3} placeholder="Visible to the firm only" value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} />
      </label>
      <button type="button" className="btn btn-primary" disabled={!dirty} onClick={() => onSave(draft)}>Save changes</button>
      <button type="button" className="btn btn-danger btn-sm" onClick={onDelete}><Icon name="trash" size={15} />Erase lead (DPDP request)</button>
    </aside>
  );
}

export default function Leads() {
  const { leads, settings, updateLead, deleteLead } = useData();
  const [params, setParams] = useSearchParams();
  const [src, setSrc] = useState('All');
  const [q, setQ] = useState('');
  const [flash, setFlash] = useFlash();

  const rows = useMemo(() => {
    const query = q.trim().toLowerCase();
    return leads
      .filter((l) => src === 'All' || l.src === src)
      .filter((l) => !query || `${l.n} ${l.s} ${l.p} ${l.e} ${l.m}`.toLowerCase().includes(query));
  }, [leads, src, q]);

  const selId = params.get('id') || rows[0]?.id;
  const sel = leads.find((l) => l.id === selId) || rows[0];
  // On phones the details open as a full-screen sheet; arriving with ?id= (e.g. from the dashboard) opens it too.
  const [sheet, setSheet] = useState(() => !!params.get('id'));
  const closeSheet = useCallback(() => setSheet(false), []);

  const pick = (id) => {
    setParams({ id }, { replace: true });
    setSheet(true);
    // Between phone and wide desktop the detail panel sits under the table, so bring it into view.
    if (window.innerWidth > 960 && window.innerWidth <= 1280) setTimeout(() => document.getElementById('lead-detail')?.scrollIntoView({ behavior: 'smooth' }), 50);
  };
  const today = new Date().toISOString().slice(0, 10);

  const exportCsv = () => {
    downloadCsv(`leads-${new Date().toISOString().slice(0, 10)}.csv`, [
      ['Name', 'Phone', 'Email', 'Service', 'Source', 'Received', 'Status', 'Assigned to', 'Follow up on', 'Message', 'Internal note'],
      ...rows.map((l) => [l.n, l.p, l.e, l.s, l.src, new Date(l.at).toLocaleString('en-IN'), l.st, l.assignee, l.followUp || '', l.m, l.note]),
    ]);
  };

  const week = Date.now() - 7 * 86400000;
  return (
    <>
      <AdminHeader title="Leads" subtitle="Every enquiry from forms, chatbot and WhatsApp">
        <button type="button" className="btn btn-outline btn-sm" onClick={exportCsv}>Export CSV</button>
      </AdminHeader>
      <div className="g4 kpis" style={{ gap: 16 }}>
        <Kpi label="New this week" value={leads.filter((l) => new Date(l.at) >= week).length} hint={`${leads.length} total`} icon="plus" />
        <Kpi label="Waiting for reply" value={leads.filter((l) => l.st === 'New').length} hint="Reply within 1 working day" icon="clock" />
        <Kpi label="From chatbot & WhatsApp" value={leads.filter((l) => l.src === 'Chatbot' || l.src === 'WhatsApp').length} hint="All time" icon="chat" />
        <Kpi label="Converted to clients" value={leads.filter((l) => l.st === 'Converted').length} hint="All time" icon="check" />
      </div>

      <div className="row wrap gap-20" style={{ alignItems: 'flex-start' }}>
        <section className="panel" style={{ flex: '999 1 600px', minWidth: 0, overflow: 'hidden' }}>
          <div className="row wrap gap-8 filter-bar" style={{ padding: 16, borderBottom: '1px solid var(--line)' }}>
            <div className="row wrap gap-8 chips">
              {SOURCES.map((s) => (
                <button key={s} type="button" className={`chip chip-sm${src === s ? ' active' : ''}`} style={{ color: src === s ? '#fff' : 'var(--ink)' }} onClick={() => setSrc(s)}>{s}</button>
              ))}
            </div>
            <label className="search-pill" style={{ marginLeft: 'auto', flex: '1 1 200px', maxWidth: 300 }}>
              <Icon name="search" size={16} />
              <span className="sr">Search leads</span>
              <input placeholder="Search name or service" value={q} onChange={(e) => setQ(e.target.value)} style={{ fontSize: 14, padding: '10px 0' }} />
            </label>
          </div>
          <div className="table-wrap">
            <table className="table table-compact rtable">
              <thead><tr><th>Lead</th><th>Service</th><th>Source</th><th>Received</th><th>Status</th></tr></thead>
              <tbody>
                {rows.length === 0 && <tr><td colSpan={5} className="muted" style={{ padding: 24 }}>No leads match.</td></tr>}
                {rows.map((l) => (
                  <tr key={l.id} className={`clickable${sel?.id === l.id ? ' selected' : ''}`} onClick={() => pick(l.id)}>
                    <td className="c-main">
                      <button type="button" className="row gap-10" onClick={(e) => { e.stopPropagation(); pick(l.id); }} style={{ border: 0, background: 'transparent', padding: 0, textAlign: 'left', color: 'var(--ink)' }}>
                        <span className="avatar avatar-sm">{initials(l.n)}</span>
                        <span className="nowrap"><b style={{ display: 'block' }}>{l.n}</b><span className="muted" style={{ fontSize: 12 }}>{l.p || l.e}</span></span>
                      </button>
                    </td>
                    <td className="c-meta c-indent">{l.s}</td>
                    <td className="c-meta"><span className="badge badge-tint">{l.src}</span></td>
                    <td className="muted nowrap c-meta">
                      {timeAgo(l.at)}
                      {l.followUp && l.st !== 'Closed' && l.st !== 'Converted' && l.followUp <= today && <span className="badge badge-warn" style={{ marginLeft: 6 }}>Follow up</span>}
                    </td>
                    <td className="c-end"><StatusBadge s={l.st} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <div style={{ display: 'contents' }}>
          {sel ? (
            <LeadDetail lead={sel} lawyers={settings.lawyers} sheet={sheet} onClose={closeSheet}
              onSave={(d) => { updateLead(sel.id, d); setFlash('Lead updated'); }}
              onDelete={() => {
                if (window.confirm(`Erase all data for ${sel.n}? This cannot be undone.`)) { deleteLead(sel.id); setParams({}, { replace: true }); setSheet(false); setFlash('Lead erased'); }
              }} />
          ) : <aside className="panel panel-pad muted lead-detail" style={{ flex: '1 1 320px' }}>No lead selected.</aside>}
        </div>
      </div>
      {flash}
    </>
  );
}
