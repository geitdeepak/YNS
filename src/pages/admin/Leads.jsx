import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Icon from '../../components/Icon';
import useNarrow from '../../lib/useNarrow';
import { AdminHeader } from './AdminLayout';
import { LEAD_STATUSES, StatusBadge, useFlash } from './common';
import { useData } from '../../state/DataContext';
import { useAuth } from '../../state/AuthContext';
import { SERVICE_OPTIONS } from '../../data/content';
import { downloadCsv, formatDate, initials, isEmail, isPhone, telHref, timeAgo, waHref } from '../../lib/utils';

const DAY = 86400000;
const SOURCES = ['Website form', 'Chatbot', 'WhatsApp', 'Phone call', 'Walk-in', 'Newsletter', 'Data rights form'];
const SORTS = [['new', 'Newest first'], ['old', 'Oldest first'], ['follow', 'Follow-up date']];
const today = () => new Date().toISOString().slice(0, 10);
const isOpen = (l) => l.st !== 'Closed' && l.st !== 'Converted';
const followDue = (l) => l.followUp && isOpen(l) && l.followUp <= today();
const overdueReply = (l) => l.st === 'New' && Date.now() - new Date(l.at).getTime() > DAY;
const needsAttention = (l) => l.st === 'New' || followDue(l);

function ago(iso) {
  const m = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 60) return `${Math.max(1, m)} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hour${h > 1 ? 's' : ''}`;
  const d = Math.round(h / 24);
  return `${d} day${d > 1 ? 's' : ''}`;
}

const pickFields = (l) => ({ assignee: l.assignee || '', st: l.st, note: l.note || '', followUp: l.followUp || '', e: l.e || '' });

/* A ready-to-edit reply: a first reply for new enquiries, a follow-up after that. */
function mailHref(lead, { signer = '', phone = '' } = {}) {
  if (!lead.e) return undefined;
  const first = (lead.n || '').split(' ')[0] || 'there';
  const fresh = lead.st === 'New';
  const what = lead.s && lead.s !== 'Something else' ? `${lead.s} enquiry` : 'enquiry';
  const subject = fresh ? `Your ${what} — Y&S Legal` : `Following up: your ${what} — Y&S Legal`;
  const body = [
    `Dear ${first},`,
    '',
    fresh ? `Thank you for contacting Y&S Legal about your ${what}.` : `I am following up on your ${what} with Y&S Legal.`,
    '',
    '',
    '',
    phone ? `If it is easier, you can also call or WhatsApp us on ${phone}.` : '',
    '',
    'Regards,',
    signer,
    'Y&S Legal',
  ].join('\n');
  return `mailto:${lead.e}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/* Human-readable list of what changed, for the activity timeline. */
function describeChanges(before, after) {
  const out = [];
  if (before.st !== after.st) out.push(`Status: ${before.st} → ${after.st}`);
  if (before.assignee !== after.assignee) out.push(after.assignee ? `Assigned to ${after.assignee}` : 'Unassigned');
  if (before.followUp !== after.followUp) out.push(after.followUp ? `Follow-up set for ${formatDate(after.followUp)}` : 'Follow-up removed');
  if (before.note !== after.note) out.push(after.note ? 'Internal note updated' : 'Internal note cleared');
  if ((before.e || '') !== (after.e || '')) out.push(after.e ? (before.e ? `Email changed to ${after.e}` : `Email added: ${after.e}`) : 'Email removed');
  return out;
}

function LeadDetail({ lead, lawyers, onSave, onDelete, sheet, onClose, onPrev, onNext, position, mailOpts }) {
  const [draft, setDraft] = useState(() => pickFields(lead));
  const [copied, setCopied] = useState(false);
  useEffect(() => { setDraft(pickFields(lead)); setCopied(false); }, [lead]);
  const dirty = Object.entries(pickFields(lead)).some(([k, v]) => draft[k] !== v);
  const emailBad = draft.e.trim() && !isEmail(draft.e);

  // Lock page scroll while the full-screen sheet is open on phones.
  useEffect(() => {
    if (!sheet) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    if (window.innerWidth <= 960) document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [sheet, onClose]);

  const quick = (st) => onSave({ ...pickFields(lead), ...draft, st });
  const copyPhone = () => navigator.clipboard?.writeText(lead.p).then(() => setCopied(true), () => {});
  const history = [...(lead.history || [])].reverse();

  return (
    <aside aria-label="Lead details" className={`panel stack gap-14 lead-detail${sheet ? ' sheet' : ''}`} id="lead-detail">
      <div className="row gap-8" style={{ justifyContent: 'space-between' }}>
        <button type="button" className="btn btn-outline btn-sm sheet-close" onClick={onClose}>
          <span style={{ display: 'inline-flex', transform: 'rotate(180deg)' }}><Icon name="arrow" size={15} /></span>All leads
        </button>
        <span className="muted" style={{ fontSize: 12 }}>{position}</span>
        <span className="row gap-6">
          <button type="button" className="icon-btn nav-btn" onClick={onPrev} disabled={!onPrev} aria-label="Previous lead" title="Previous lead (↑)"><Icon name="back" size={16} /></button>
          <button type="button" className="icon-btn nav-btn" onClick={onNext} disabled={!onNext} aria-label="Next lead" title="Next lead (↓)"><span style={{ display: 'inline-flex', transform: 'rotate(180deg)' }}><Icon name="back" size={16} /></span></button>
        </span>
      </div>

      <div className="row gap-12">
        <span className="avatar" style={{ width: 48, height: 48, flexBasis: 48 }}>{initials(lead.n)}</span>
        <div className="grow">
          <h2 style={{ fontSize: 20, fontWeight: 700, overflowWrap: 'anywhere' }}>{lead.n}</h2>
          <p className="muted" style={{ fontSize: 13 }}>{lead.src} · {timeAgo(lead.at)}</p>
        </div>
        <StatusBadge s={lead.st} />
      </div>
      {overdueReply(lead) && <div className="note row gap-8" style={{ background: 'var(--warn-bg)', color: 'var(--warn)' }}><Icon name="clock" size={16} />Waiting {ago(lead.at)} — past the 1-working-day reply promise.</div>}

      <div className="detail-grid">
        <div><p>Phone</p><b>{lead.p || '—'}</b>{lead.p && <button type="button" className="link-btn" style={{ fontSize: 12 }} onClick={copyPhone}>{copied ? 'Copied' : 'Copy'}</button>}</div>
        <div><p>Service</p><b>{lead.s}</b></div>
        {lead.e && <div style={{ gridColumn: '1 / -1' }}><p>Email</p><b>{lead.e}</b></div>}
      </div>
      <div className="card" style={{ borderRadius: 16, padding: 14, fontSize: 14, lineHeight: 1.55 }}>
        <p className="muted" style={{ fontSize: 12, marginBottom: 4 }}>Message</p>{lead.m || '—'}
        {lead.booking && <p style={{ marginTop: 8 }}><span className="badge badge-tint">Booking: {lead.booking.meeting} · {lead.booking.date} · {lead.booking.time} IST</span></p>}
      </div>
      <div className="lead-contact-btns">
        <a href={lead.p ? telHref(lead.p) : undefined} aria-disabled={!lead.p} className="btn btn-navy btn-sm" style={!lead.p ? { opacity: 0.5, pointerEvents: 'none' } : undefined}><Icon name="phone" size={15} />Call</a>
        <a href={lead.p ? waHref(lead.p, `Hello ${lead.n}, this is Y&S Legal about your ${lead.s} enquiry.`) : undefined} target="_blank" rel="noopener noreferrer" className="btn btn-wa btn-sm" style={!lead.p ? { opacity: 0.5, pointerEvents: 'none' } : undefined}><Icon name="whatsapp" size={15} />WhatsApp</a>
        {lead.e
          ? <a href={mailHref(lead, mailOpts)} className="btn btn-outline btn-sm"><Icon name="mail" size={15} />Email</a>
          : <button type="button" className="btn btn-outline btn-sm no-email" onClick={() => document.getElementById('lead-email-input')?.focus()} title="No email yet — add one below" aria-label="No email yet — add one"><Icon name="mail" size={15} />Email</button>}
      </div>

      <div className="stack gap-6">
        <span className="label">Move to</span>
        <div className="stage-steps" role="group" aria-label="Set status">
          {LEAD_STATUSES.map((s) => (
            <button key={s} type="button" className={lead.st === s ? 'on' : ''} aria-pressed={lead.st === s} onClick={() => lead.st !== s && quick(s)}>{s === 'Consultation booked' ? 'Booked' : s}</button>
          ))}
        </div>
      </div>

      <div className="grid-form-2">
        <label className="field"><span>Assign to</span>
          <select className="input input-sm" value={draft.assignee} onChange={(e) => setDraft({ ...draft, assignee: e.target.value })}>
            <option value="">Unassigned</option>
            {lawyers.map((l) => <option key={l}>{l}</option>)}
          </select>
        </label>
        <label className="field"><span>Follow up on</span>
          <input type="date" className="input input-sm" value={draft.followUp} onChange={(e) => setDraft({ ...draft, followUp: e.target.value })} />
        </label>
      </div>
      <label className="field"><span>Email</span>
        <input id="lead-email-input" type="email" inputMode="email" autoCapitalize="off" spellCheck={false} className="input input-sm" placeholder={lead.e ? '' : 'Not given yet — add it after a call'} value={draft.e} onChange={(e) => setDraft({ ...draft, e: e.target.value })} aria-invalid={!!emailBad} />
        {emailBad && <span className="error-text">Please check the email address.</span>}
      </label>
      <label className="field"><span>Internal note</span>
        <textarea className="input input-sm" rows={3} placeholder="Visible to the firm only" value={draft.note} onChange={(e) => setDraft({ ...draft, note: e.target.value })} />
      </label>
      <div className={`detail-save${dirty ? ' dirty' : ''}`}>
        <button type="button" className="btn btn-primary" disabled={!dirty || !!emailBad} onClick={() => onSave({ ...draft, e: draft.e.trim().toLowerCase() })}>Save changes</button>
      </div>

      <div className="stack gap-8">
        <span className="label">Activity</span>
        <ol className="activity">
          {history.map((h, i) => <li key={`${h.at}-${i}`}><span>{h.text}</span><time>{timeAgo(h.at)}</time></li>)}
          <li><span>Enquiry received via {lead.src}</span><time>{timeAgo(lead.at)}</time></li>
        </ol>
      </div>
      <button type="button" className="btn btn-danger btn-sm" onClick={onDelete}><Icon name="trash" size={15} />Erase lead (DPDP request)</button>
    </aside>
  );
}

/* Call, WhatsApp and Email buttons for a lead. With no email on file, the Email button opens the lead to add one. */
function LeadActions({ l, mailOpts, onAddEmail, row = false }) {
  const stop = (e) => e.stopPropagation();
  return (
    <span className={`lead-item-acts${row ? ' lead-row-acts' : ''}`} onClick={stop}>
      {l.p && <a href={telHref(l.p)} className="icon-btn" aria-label={`Call ${l.n}`} title={`Call ${l.p}`}><Icon name="phone" size={16} /></a>}
      {l.p && <a href={waHref(l.p, `Hello ${l.n}, this is Y&S Legal about your ${l.s} enquiry.`)} target="_blank" rel="noopener noreferrer" className="icon-btn wa" aria-label={`WhatsApp ${l.n}`} title="WhatsApp"><Icon name="whatsapp" size={16} /></a>}
      {l.e
        ? <a href={mailHref(l, mailOpts)} className="icon-btn mail" aria-label={`Email ${l.n}`} title={`Email ${l.e}`}><Icon name="mail" size={16} /></a>
        : <button type="button" className="icon-btn mail none" aria-label={`Add an email for ${l.n}`} title="No email yet — click to add one" onClick={() => onAddEmail(l.id)}><Icon name="mail" size={16} /></button>}
    </span>
  );
}

/* Record an enquiry that came in by phone, walk-in or another channel. */
function AddLeadForm({ lawyers, onAdd, onCancel }) {
  const [f, setF] = useState({ n: '', p: '', e: '', s: SERVICE_OPTIONS[0], src: 'Phone call', m: '', assignee: '' });
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = (e) => {
    e.preventDefault();
    if (!f.n.trim()) return setErr('Please enter a name.');
    if (!f.p.trim() && !f.e.trim()) return setErr('Please enter a phone number or email.');
    if (f.p.trim() && !isPhone(f.p)) return setErr('Please check the phone number.');
    onAdd({ ...f, n: f.n.trim() });
    return undefined;
  };
  return (
    <form className="panel panel-pad stack gap-12 add-lead" onSubmit={submit}>
      <div className="row" style={{ justifyContent: 'space-between' }}><h2 style={{ fontSize: 18 }}>Add a lead</h2>
        <button type="button" className="icon-btn" style={{ width: 34, height: 34, flexBasis: 34 }} onClick={onCancel} aria-label="Cancel"><Icon name="close" size={16} /></button></div>
      <div className="grid-form-3">
        <label className="field"><span>Name</span><input className="input input-sm" value={f.n} onChange={set('n')} autoFocus /></label>
        <label className="field"><span>Phone</span><input className="input input-sm" value={f.p} onChange={set('p')} inputMode="tel" /></label>
        <label className="field"><span>Email</span><input className="input input-sm" type="email" value={f.e} onChange={set('e')} /></label>
        <label className="field"><span>Service</span><select className="input input-sm" value={f.s} onChange={set('s')}>{SERVICE_OPTIONS.map((s) => <option key={s}>{s}</option>)}</select></label>
        <label className="field"><span>Came in via</span><select className="input input-sm" value={f.src} onChange={set('src')}>{SOURCES.map((s) => <option key={s}>{s}</option>)}</select></label>
        <label className="field"><span>Assign to</span><select className="input input-sm" value={f.assignee} onChange={set('assignee')}><option value="">Unassigned</option>{lawyers.map((l) => <option key={l}>{l}</option>)}</select></label>
      </div>
      <label className="field"><span>What do they need?</span><textarea className="input input-sm" rows={2} value={f.m} onChange={set('m')} /></label>
      {err && <p className="error-text">{err}</p>}
      <div className="row gap-8"><button type="submit" className="btn btn-navy btn-sm">Add lead</button><button type="button" className="btn btn-outline btn-sm" onClick={onCancel}>Cancel</button></div>
    </form>
  );
}

export default function Leads() {
  const { leads: allLeads, settings, addLead, updateLead, deleteLead } = useData();
  const { scopeLeads, leadScope, user } = useAuth();
  // Lawyers with "only their leads" see just the enquiries assigned to them.
  const leads = useMemo(() => scopeLeads(allLeads), [allLeads, scopeLeads]);
  const [params, setParams] = useSearchParams();
  const [view, setView] = useState(() => params.get('view') || 'all');
  const [src, setSrc] = useState('All');
  const [who, setWho] = useState('All');
  const [sort, setSort] = useState('new');
  const [q, setQ] = useState('');
  const [adding, setAdding] = useState(false);
  const narrow = useNarrow();
  // When the open lead takes space beside the list, the table may not fit; use the card list then.
  const listRef = useRef(null);
  const [listW, setListW] = useState(1000);
  useEffect(() => {
    const el = listRef.current;
    if (!el || !('ResizeObserver' in window)) return undefined;
    const ro = new ResizeObserver(([e]) => setListW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const cards = narrow || listW < 900;
  const [showFilters, setShowFilters] = useState(false);
  const [flash, setFlash] = useFlash();

  const VIEWS = useMemo(() => [
    ['all', 'All', () => true],
    ['attention', 'Needs attention', needsAttention],
    ...LEAD_STATUSES.map((s) => [s, s === 'Consultation booked' ? 'Booked' : s, (l) => l.st === s]),
  ], []);

  const rows = useMemo(() => {
    const query = q.trim().toLowerCase();
    const test = view === 'follow' ? followDue : VIEWS.find(([k]) => k === view)?.[2] || (() => true);
    const out = leads
      .filter(test)
      .filter((l) => src === 'All' || l.src === src)
      .filter((l) => who === 'All' || (who === '' ? !l.assignee : l.assignee === who))
      .filter((l) => !query || `${l.n} ${l.s} ${l.p} ${l.e} ${l.m} ${l.note}`.toLowerCase().includes(query));
    if (sort === 'old') out.sort((a, b) => a.at.localeCompare(b.at));
    else if (sort === 'follow') out.sort((a, b) => (a.followUp || '9999').localeCompare(b.followUp || '9999'));
    else out.sort((a, b) => b.at.localeCompare(a.at));
    return out;
  }, [leads, view, src, who, sort, q, VIEWS]);

  const selId = params.get('id') || rows[0]?.id;
  const sel = leads.find((l) => l.id === selId) || rows[0];
  const idx = rows.findIndex((l) => l.id === sel?.id);
  // On phones the details open as a full-screen sheet; arriving with ?id= (e.g. from the dashboard) opens it too.
  const [sheet, setSheet] = useState(() => !!params.get('id'));
  const closeSheet = useCallback(() => setSheet(false), []);

  const pick = useCallback((id, openSheet = true) => {
    setParams({ id }, { replace: true });
    if (openSheet) setSheet(true);
    // Between phone and wide desktop the detail panel sits under the table, so bring it into view.
    if (openSheet && window.innerWidth > 960 && window.innerWidth <= 1280) setTimeout(() => document.getElementById('lead-detail')?.scrollIntoView({ behavior: 'smooth' }), 50);
  }, [setParams]);

  // ↑ / ↓ move between leads (when not typing in a field).
  useEffect(() => {
    const onKey = (e) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.metaKey || e.ctrlKey) return;
      if (e.key === 'ArrowDown' && idx < rows.length - 1) { e.preventDefault(); pick(rows[idx + 1].id, false); }
      if (e.key === 'ArrowUp' && idx > 0) { e.preventDefault(); pick(rows[idx - 1].id, false); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [idx, rows, pick]);

  const mailOpts = { signer: user?.name || '', phone: settings.phone };
  // No email on file: open the lead and put the cursor in its Email box.
  const addEmail = (id) => { pick(id); setTimeout(() => document.getElementById('lead-email-input')?.focus(), 80); };
  const save = (d) => {
    const changes = describeChanges(pickFields(sel), { ...pickFields(sel), ...d });
    const at = new Date().toISOString();
    updateLead(sel.id, { ...d, history: [...(sel.history || []), ...changes.map((text) => ({ at, text }))] });
    setFlash(changes.length === 1 ? changes[0] : 'Lead updated');
  };

  const exportCsv = () => {
    downloadCsv(`leads-${today()}.csv`, [
      ['Name', 'Phone', 'Email', 'Service', 'Source', 'Received', 'Status', 'Assigned to', 'Follow up on', 'Message', 'Internal note'],
      ...rows.map((l) => [l.n, l.p, l.e, l.s, l.src, new Date(l.at).toLocaleString('en-IN'), l.st, l.assignee, l.followUp || '', l.m, l.note]),
    ]);
  };

  const count = (test) => leads.filter(test).length;
  const filtersOn = view !== 'all' || src !== 'All' || who !== 'All' || q.trim();
  const reset = () => { setView('all'); setSrc('All'); setWho('All'); setQ(''); };
  const thisWeek = count((l) => Date.now() - new Date(l.at).getTime() <= 7 * DAY);
  const usedSources = [...new Set([...SOURCES, ...leads.map((l) => l.src)])].filter((s) => leads.some((l) => l.src === s));

  return (
    <>
      <AdminHeader title="Leads" subtitle={leadScope === 'own' ? 'The enquiries assigned to you' : 'Every enquiry from forms, chatbot, WhatsApp and phone'}>
        <button type="button" className="btn btn-outline btn-sm export-btn" onClick={exportCsv} aria-label="Export CSV" title="Export CSV"><Icon name="upload" size={15} /><span className="btn-label">Export {filtersOn ? `${rows.length} ` : ''}CSV</span></button>
        <button type="button" className="btn btn-navy btn-sm" onClick={() => setAdding(true)}><Icon name="plus" size={15} />Add lead</button>
      </AdminHeader>

      {adding && <AddLeadForm lawyers={settings.lawyers} onCancel={() => setAdding(false)}
        onAdd={(f) => { const l = addLead({ ...f, history: [] }); setAdding(false); reset(); pick(l.id); setFlash('Lead added'); }} />}

      <div className="g4 kpis lead-kpis" style={{ gap: 16 }}>
        {[
          ['all', 'New this week', thisWeek, `${leads.length} in total`, 'plus'],
          ['New', 'Waiting for reply', count((l) => l.st === 'New'), `${count(overdueReply)} past 1 working day`, 'clock', count(overdueReply) > 0],
          ['follow', 'Follow-ups due', count(followDue), 'Today or earlier', 'calendar', count(followDue) > 0],
          ['Converted', 'Converted to clients', count((l) => l.st === 'Converted'), `${leads.length ? Math.round((count((l) => l.st === 'Converted') / leads.length) * 100) : 0}% of all leads`, 'check'],
        ].map(([v, label, value, hint, icon, warn]) => (
          <button key={label} type="button" className={`panel kpi kpi-link kpi-btn${warn ? ' tone-warn' : ''}${view === v && v !== 'all' ? ' active' : ''}`} onClick={() => setView(view === v ? 'all' : v)}>
            <span className="kpi-head">{label}<span className="kpi-ic"><Icon name={icon} size={16} /></span></span>
            <b className="kpi-value">{value}</b>
            <span className="muted" style={{ fontSize: 12 }}>{hint}</span>
          </button>
        ))}
      </div>

      <div className="row wrap gap-20" style={{ alignItems: 'flex-start' }}>
        <section className="panel" ref={listRef} style={{ flex: '999 1 600px', minWidth: 0, overflow: 'hidden' }}>
          <div className="lead-tabs" role="tablist" aria-label="Lead status">
            {VIEWS.map(([k, label, test]) => (
              <button key={k} type="button" role="tab" aria-selected={view === k} className={view === k ? 'on' : ''} onClick={(e) => { setView(k); e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }}>
                {label}<span className={`cnt${k === 'attention' && count(test) ? ' hot' : ''}`}>{count(test)}</span>
              </button>
            ))}
          </div>
          <div className="lead-filters">
            <label className="search-pill" style={{ flex: '1 1 220px' }}>
              <Icon name="search" size={16} />
              <span className="sr">Search leads</span>
              <input placeholder="Search name, phone or note" value={q} onChange={(e) => setQ(e.target.value)} style={{ fontSize: 14, padding: '10px 0' }} />
            </label>
            {narrow && (
              <button type="button" className={`btn btn-outline btn-sm filter-toggle${showFilters ? ' on' : ''}`} onClick={() => setShowFilters(!showFilters)} aria-expanded={showFilters}>
                <Icon name="settings" size={15} />Filters{(src !== 'All' ? 1 : 0) + (who !== 'All' ? 1 : 0) + (sort !== 'new' ? 1 : 0) > 0 && <span className="cnt-dot">{(src !== 'All' ? 1 : 0) + (who !== 'All' ? 1 : 0) + (sort !== 'new' ? 1 : 0)}</span>}
              </button>
            )}
            {(!narrow || showFilters) && <>
            <select className="input input-sm" value={src} onChange={(e) => setSrc(e.target.value)} aria-label="Source">
              <option value="All">All sources</option>{usedSources.map((s) => <option key={s}>{s}</option>)}
            </select>
            <select className="input input-sm" value={who} onChange={(e) => setWho(e.target.value)} aria-label="Assigned to">
              <option value="All">Everyone</option><option value="">Unassigned</option>{settings.lawyers.map((l) => <option key={l}>{l}</option>)}
            </select>
            <select className="input input-sm" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
              {SORTS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
            </>}
          </div>
          {cards ? (
            <ul className={`lead-items${narrow ? '' : ' lead-items-wide'}`}>
              {rows.length === 0 && (
                <li className="pub-empty">
                  <span className="muted">{leads.length ? 'No leads match these filters.' : 'No leads yet. Enquiries from the website, chatbot and WhatsApp appear here.'}</span>
                  {filtersOn && <button type="button" className="btn btn-outline btn-sm" onClick={reset}>Clear filters</button>}
                </li>
              )}
              {rows.map((l) => (
                <li key={l.id} className={`lead-item${l.st === 'New' ? ' unread' : ''}${!narrow && sel?.id === l.id ? ' selected' : ''}`}>
                  <button type="button" className="lead-item-main" onClick={() => pick(l.id)}>
                    <span className="avatar avatar-sm">{initials(l.n)}</span>
                    <span className="stack grow" style={{ gap: 3, minWidth: 0 }}>
                      <span className="row gap-8" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <b className="lead-item-name">{l.n}</b>
                        <StatusBadge s={l.st} />
                      </span>
                      <span className="lead-item-sub">{l.s} · {l.src}</span>
                      {l.m && <span className="muted lead-item-msg">{l.m}</span>}
                      <span className="row wrap gap-6 lead-item-foot">
                        {overdueReply(l) ? <span className="badge badge-warn">Waiting {ago(l.at)}</span> : <span className="muted">{timeAgo(l.at)}</span>}
                        {followDue(l) && <span className="badge badge-blue">Follow up</span>}
                        {l.assignee && <span className="muted row" style={{ gap: 3 }}><Icon name="user" size={12} />{l.assignee.replace(/^(Adv\.|Advocate)\s+/, '')}</span>}
                      </span>
                    </span>
                  </button>
                  <LeadActions l={l} mailOpts={mailOpts} onAddEmail={addEmail} />
                </li>
              ))}
            </ul>
          ) : (
          <div className="table-wrap">
            <table className="table table-compact rtable">
              <thead><tr><th>Lead</th><th>Service</th><th>Source</th><th>Received</th><th>Status</th><th><span className="sr">Contact</span></th></tr></thead>
              <tbody>
                {rows.length === 0 && (
                  <tr><td colSpan={6} style={{ padding: 28 }}>
                    <span className="stack gap-10" style={{ alignItems: 'flex-start' }}>
                      <span className="muted">{leads.length ? 'No leads match these filters.' : 'No leads yet. Enquiries from the website, chatbot and WhatsApp appear here.'}</span>
                      {filtersOn && <button type="button" className="btn btn-outline btn-sm" onClick={reset}>Clear filters</button>}
                    </span>
                  </td></tr>
                )}
                {rows.map((l) => (
                  <tr key={l.id} className={`clickable${sel?.id === l.id ? ' selected' : ''}${l.st === 'New' ? ' unread' : ''}`} onClick={() => pick(l.id)}>
                    <td className="c-main">
                      <button type="button" className="row gap-10" onClick={(e) => { e.stopPropagation(); pick(l.id); }} style={{ border: 0, background: 'transparent', padding: 0, textAlign: 'left', color: 'var(--ink)' }}>
                        <span className="avatar avatar-sm">{initials(l.n)}</span>
                        <span className="nowrap"><b style={{ display: 'block' }}>{l.n}</b><span className="muted" style={{ fontSize: 12 }}>{l.p || l.e}</span></span>
                      </button>
                    </td>
                    <td className="c-meta c-indent">
                      <span className="stack" style={{ gap: 2 }}>
                        <span>{l.s}</span>
                        {l.m && <span className="muted msg-preview">{l.m}</span>}
                      </span>
                    </td>
                    <td className="c-meta"><span className="badge badge-tint">{l.src}</span></td>
                    <td className="muted nowrap c-meta">
                      {overdueReply(l) ? <span className="badge badge-warn">Waiting {ago(l.at)}</span> : timeAgo(l.at)}
                      {followDue(l) && <span className="badge badge-blue" style={{ marginLeft: 6 }}>Follow up</span>}
                      {l.assignee && <span className="assignee" title={`Assigned to ${l.assignee}`}>{initials(l.assignee.replace(/^(Adv\.|Advocate|Ms\.|Mr\.)\s+/, ''))}</span>}
                    </td>
                    <td className="c-end"><StatusBadge s={l.st} /></td>
                    <td className="c-acts"><LeadActions l={l} mailOpts={mailOpts} onAddEmail={addEmail} row /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
          <p className="muted lead-foot">{rows.length} of {leads.length} leads{rows.length > 1 && !narrow ? ' · use ↑ ↓ to move between leads' : ''}</p>
        </section>
        <div style={{ display: 'contents' }}>
          {sel ? (
            <LeadDetail lead={sel} lawyers={settings.lawyers} sheet={sheet} onClose={closeSheet} onSave={save} mailOpts={mailOpts}
              position={idx >= 0 ? `${idx + 1} of ${rows.length}` : ''}
              onPrev={idx > 0 ? () => pick(rows[idx - 1].id, false) : null}
              onNext={idx >= 0 && idx < rows.length - 1 ? () => pick(rows[idx + 1].id, false) : null}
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
