import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import Icon from '../../components/Icon';
import { AdminHeader } from './AdminLayout';
import { useFlash } from './common';
import { useData } from '../../state/DataContext';
import { useAuth } from '../../state/AuthContext';
import { APP_STATUSES, APP_TONE, EXPERIENCE, JOB_TONE, JOB_TYPES, WORK_MODES, appRef, fileSize, jobMeta, jobState, lines } from '../../lib/careers';
import { downloadCsv, formatDate, initials, telHref, timeAgo, waHref } from '../../lib/utils';

const AppBadge = ({ s }) => <span className={`badge ${APP_TONE[s] || 'badge-grey'}`}>{s}</span>;
const JobBadge = ({ job }) => { const st = jobState(job); return <span className={`badge ${JOB_TONE[st]}`}>{st}</span>; };

/* Open an uploaded CV in a new tab (data: URLs can't be opened directly, so go through a Blob). */
function openCv(file) {
  const [head, b64] = file.data.split(',');
  const type = head.match(/data:([^;]+)/)?.[1] || file.type;
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const url = URL.createObjectURL(new Blob([bytes], { type }));
  window.open(url, '_blank', 'noopener');
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

/* ---------- Application detail (side panel on desktop, full screen on phones) ---------- */
function ApplicationPanel({ app, job, onClose, onPrev, onNext, pos, total }) {
  const { updateApplication, deleteApplication } = useData();
  const { user } = useAuth();
  const [notes, setNotes] = useState(app.notes || '');
  const [flash, setFlash] = useFlash();
  useEffect(() => setNotes(app.notes || ''), [app.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest?.('input, textarea, select')) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') onNext?.();
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') onPrev?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose, onNext, onPrev]);

  const log = (text) => [{ at: new Date().toISOString(), text: `${text}${user?.name ? ` — ${user.name}` : ''}` }, ...(app.history || [])];
  const setStatus = (s) => { if (s !== app.status) { updateApplication(app.id, { status: s, history: log(`Status: ${app.status} → ${s}`) }); setFlash(`Marked as ${s}`); } };
  const saveNotes = () => { updateApplication(app.id, { notes, history: log('Notes updated') }); setFlash('Notes saved'); };
  const remove = () => { if (window.confirm(`Delete ${app.name}’s application? This can’t be undone.`)) { deleteApplication(app.id); onClose(); } };
  const first = app.name.split(' ')[0];
  const waText = `Hello ${first}, this is Y&S Legal about your application for ${app.jobTitle}.`;

  return (
    <>
      <div className="drawer-backdrop app-backdrop" onClick={onClose} />
      <aside className="app-panel" role="dialog" aria-modal="true" aria-label={`Application from ${app.name}`}>
        <div className="app-panel-head">
          <span className="avatar">{initials(app.name)}</span>
          <span className="stack grow" style={{ gap: 2, minWidth: 0 }}>
            <b className="app-name">{app.name}</b>
            <span className="muted" style={{ fontSize: 13 }}>{appRef(app)} · applied {timeAgo(app.at)}</span>
          </span>
          {total > 1 && (
            <span className="row gap-6 hide-sm">
              <button type="button" className="icon-btn" onClick={onPrev} disabled={!onPrev} aria-label="Previous application"><span style={{ display: 'inline-flex', transform: 'rotate(90deg)' }}><Icon name="back" size={15} /></span></button>
              <span className="muted tnum" style={{ fontSize: 12 }}>{pos}/{total}</span>
              <button type="button" className="icon-btn" onClick={onNext} disabled={!onNext} aria-label="Next application"><span style={{ display: 'inline-flex', transform: 'rotate(-90deg)' }}><Icon name="back" size={15} /></span></button>
            </span>
          )}
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="close" size={16} /></button>
        </div>

        <div className="app-panel-body">
          <div className="app-acts">
            <a className="btn btn-outline btn-sm" href={telHref(app.phone)}><Icon name="phone" size={15} />Call</a>
            <a className="btn btn-outline btn-sm" href={waHref(app.phone, waText)} target="_blank" rel="noopener noreferrer"><Icon name="whatsapp" size={15} />WhatsApp</a>
            <a className="btn btn-outline btn-sm" href={`mailto:${app.email}?subject=${encodeURIComponent(`Your application for ${app.jobTitle} — Y&S Legal`)}`}><Icon name="mail" size={15} />Email</a>
          </div>

          <div className="stack gap-8">
            <span className="app-label">Stage</span>
            <div className="app-stages" role="group" aria-label="Application stage">
              {APP_STATUSES.map((s) => <button key={s} type="button" className={`${app.status === s ? 'on ' : ''}st-${s.toLowerCase()}`} aria-pressed={app.status === s} onClick={() => setStatus(s)}>{s}</button>)}
            </div>
          </div>

          <dl className="app-dl">
            <div className="wide"><dt>Position</dt><dd>{job ? <Link to={`/admin/careers/jobs/${job.id}`}>{app.jobTitle}</Link> : app.jobTitle}</dd></div>
            <div><dt>Experience</dt><dd>{app.experience || '—'}</dd></div>
            <div><dt>City</dt><dd>{app.city || '—'}</dd></div>
            <div className="wide"><dt>Email</dt><dd><a href={`mailto:${app.email}`} style={{ overflowWrap: 'anywhere' }}>{app.email}</a></dd></div>
            <div><dt>Phone</dt><dd><a href={telHref(app.phone)}>{app.phone}</a></dd></div>
            <div><dt>Applied</dt><dd>{formatDate(app.at, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</dd></div>
          </dl>

          <div className="stack gap-8">
            <span className="app-label">CV</span>
            {app.cvFile ? (
              <div className="cv-picked">
                <span className="cv-ic"><Icon name="doc" size={18} /></span>
                <span className="stack grow" style={{ gap: 2, minWidth: 0 }}><b className="cv-name">{app.cvFile.name}</b><span className="muted" style={{ fontSize: 12 }}>{fileSize(app.cvFile.size)}</span></span>
                <button type="button" className="btn btn-outline btn-sm" onClick={() => openCv(app.cvFile)}>Open</button>
                <a className="btn btn-navy btn-sm" href={app.cvFile.data} download={app.cvFile.name}><Icon name="upload" size={14} />Download</a>
              </div>
            ) : app.cvLink ? (
              <a className="cv-picked cv-link" href={app.cvLink} target="_blank" rel="noopener noreferrer">
                <span className="cv-ic"><Icon name="link" size={18} /></span>
                <span className="stack grow" style={{ gap: 2, minWidth: 0 }}><b className="cv-name">{app.cvLink.replace(/^https?:\/\//, '')}</b><span className="muted" style={{ fontSize: 12 }}>Opens in a new tab</span></span>
                <Icon name="external" size={16} />
              </a>
            ) : <span className="muted" style={{ fontSize: 14 }}>No CV attached.</span>}
          </div>

          {app.note && <div className="stack gap-8"><span className="app-label">Their note</span><p className="app-note">{app.note}</p></div>}

          <label className="field"><span className="app-label">Internal notes</span>
            <textarea className="input input-sm" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Interview feedback, salary expectations, joining date…" />
          </label>
          {notes !== (app.notes || '') && <button type="button" className="btn btn-navy btn-sm" style={{ alignSelf: 'flex-start' }} onClick={saveNotes}>Save notes</button>}

          <div className="stack gap-8">
            <span className="app-label">Activity</span>
            <ul className="app-log">
              {(app.history || []).map((h, i) => <li key={i}><span className="muted">{timeAgo(h.at)}</span>{h.text}</li>)}
              <li><span className="muted">{timeAgo(app.at)}</span>Applied on the website</li>
            </ul>
          </div>

          <button type="button" className="btn btn-danger btn-sm" style={{ alignSelf: 'flex-start', marginTop: 8 }} onClick={remove}><Icon name="trash" size={14} />Delete application</button>
        </div>
        {total > 1 && (
          <div className="app-panel-foot">
            <button type="button" className="btn btn-outline btn-sm" onClick={onPrev} disabled={!onPrev}><span style={{ display: 'inline-flex' }}><Icon name="back" size={15} /></span>Previous</button>
            <span className="muted tnum">{pos} of {total}</span>
            <button type="button" className="btn btn-outline btn-sm" onClick={onNext} disabled={!onNext}>Next<span style={{ display: 'inline-flex', transform: 'rotate(180deg)' }}><Icon name="back" size={15} /></span></button>
          </div>
        )}
        {flash}
      </aside>
    </>
  );
}

/* ---------- Careers: applications and jobs ---------- */
export default function CareersAdmin() {
  const { jobs, applications, saveJob, deleteJob } = useData();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'jobs' ? 'jobs' : 'apps';
  const setTab = (t) => setParams((p) => { const n = new URLSearchParams(p); if (t === 'jobs') n.set('tab', 'jobs'); else n.delete('tab'); n.delete('id'); return n; }, { replace: true });
  const [status, setStatus] = useState('all');
  const [jobFilter, setJobFilter] = useState(params.get('job') || 'all');
  const [q, setQ] = useState('');
  const [menu, setMenu] = useState(null);
  const [flash, setFlash] = useFlash();
  const openId = params.get('id');
  const pick = (id) => setParams((p) => { const n = new URLSearchParams(p); if (id) n.set('id', id); else n.delete('id'); return n; });

  useEffect(() => {
    if (!menu) return undefined;
    const close = (e) => { if (!e.target.closest?.('.pub-menu')) setMenu(null); };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [menu]);

  const yearStart = `${new Date().getFullYear()}-01-01`;
  const openJobs = jobs.filter((j) => jobState(j) === 'Open');
  const count = (s) => applications.filter((a) => s === 'all' || a.status === s).length;
  const appsFor = (jobId) => applications.filter((a) => a.jobId === jobId);

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return applications
      .filter((a) => status === 'all' || a.status === status)
      .filter((a) => jobFilter === 'all' || (jobFilter === 'general' ? !a.jobId : a.jobId === jobFilter))
      .filter((a) => !term || [a.name, a.email, a.phone, a.city, a.jobTitle, a.note, appRef(a)].join(' ').toLowerCase().includes(term))
      .sort((a, b) => b.at.localeCompare(a.at));
  }, [applications, status, jobFilter, q]);

  const current = applications.find((a) => a.id === openId);
  const idx = rows.findIndex((a) => a.id === openId);

  const exportCsv = () => downloadCsv(`job-applications-${new Date().toISOString().slice(0, 10)}.csv`, [
    ['Reference', 'Applied', 'Name', 'Email', 'Phone', 'City', 'Experience', 'Position', 'Stage', 'CV', 'Note', 'Internal notes'],
    ...rows.map((a) => [appRef(a), a.at.slice(0, 10), a.name, a.email, a.phone, a.city, a.experience, a.jobTitle, a.status, a.cvFile ? `File: ${a.cvFile.name}` : a.cvLink, a.note, a.notes]),
  ]);

  const setJobStatus = (j, s) => { setMenu(null); saveJob({ ...j, status: s }); setFlash(s === 'Open' ? 'Job is live on the Careers page' : s === 'Closed' ? 'Job closed — removed from the Careers page' : 'Saved'); };
  const duplicate = (j) => { setMenu(null); saveJob({ ...j, id: undefined, createdAt: undefined, title: `${j.title} (copy)`, status: 'Draft' }); setFlash('Copied as a draft'); };
  const remove = (j) => {
    setMenu(null);
    const n = appsFor(j.id).length;
    if (!window.confirm(`Delete “${j.title}”?${n ? ` Its ${n} application${n === 1 ? '' : 's'} will be kept.` : ''}`)) return;
    deleteJob(j.id); setFlash('Job deleted');
  };

  const kpis = [
    ['jobs', 'Open jobs', openJobs.length, `${jobs.length} in total`, 'briefcase'],
    ['New', 'New applications', count('New'), 'Not reviewed yet', 'clock', count('New') > 0],
    ['Interview', 'In interview', count('Interview'), `${count('Shortlisted')} shortlisted`, 'users'],
    ['Hired', 'Hired this year', applications.filter((a) => a.status === 'Hired' && a.at >= yearStart).length, `${count('all')} applications in total`, 'check'],
  ];

  return (
    <>
      <AdminHeader title="Careers" subtitle="Jobs on the website and the applications you receive">
        {tab === 'apps' && <button type="button" className="btn btn-outline btn-sm export-btn" onClick={exportCsv} disabled={!rows.length} aria-label="Export CSV" title="Export CSV"><Icon name="upload" size={15} /><span className="btn-label">Export CSV</span></button>}
        <Link to="/admin/careers/jobs/new" className="btn btn-navy btn-sm"><Icon name="plus" size={16} />New job</Link>
      </AdminHeader>

      <div className="g4 kpis lead-kpis" style={{ gap: 16 }}>
        {kpis.map(([v, label, value, hint, icon, warn]) => (
          <button key={label} type="button" className={`panel kpi kpi-link kpi-btn${warn ? ' tone-warn' : ''}${(v === 'jobs' ? tab === 'jobs' : tab === 'apps' && status === v) ? ' active' : ''}`}
            onClick={() => { if (v === 'jobs') setTab('jobs'); else { setTab('apps'); setStatus(status === v ? 'all' : v); } }}>
            <span className="kpi-head">{label}<span className="kpi-ic"><Icon name={icon} size={16} /></span></span>
            <b className="kpi-value">{value}</b>
            <span className="muted" style={{ fontSize: 12 }}>{hint}</span>
          </button>
        ))}
      </div>

      <div className="seg careers-switch" role="tablist" aria-label="Careers">
        <button type="button" role="tab" aria-selected={tab === 'apps'} className={tab === 'apps' ? 'on' : ''} onClick={() => setTab('apps')}>Applications <span className="cnt">{applications.length}</span></button>
        <button type="button" role="tab" aria-selected={tab === 'jobs'} className={tab === 'jobs' ? 'on' : ''} onClick={() => setTab('jobs')}>Jobs <span className="cnt">{jobs.length}</span></button>
      </div>

      {tab === 'apps' && (
        <section className="panel" style={{ overflow: 'hidden' }}>
          <div className="lead-tabs" role="tablist" aria-label="Application stage">
            {['all', ...APP_STATUSES].map((s) => (
              <button key={s} type="button" role="tab" aria-selected={status === s} className={status === s ? 'on' : ''} onClick={(e) => { setStatus(s); e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }}>
                {s === 'all' ? 'All' : s}<span className={`cnt${s === 'New' && count('New') ? ' hot' : ''}`}>{count(s)}</span>
              </button>
            ))}
          </div>
          <div className="lead-filters careers-filters">
            <label className="search-pill" style={{ flex: '1 1 220px' }}>
              <Icon name="search" size={16} /><span className="sr">Search applications</span>
              <input placeholder="Search name, email, city or reference" value={q} onChange={(e) => setQ(e.target.value)} style={{ fontSize: 14, padding: '10px 0' }} />
            </label>
            <select className="input input-sm" value={jobFilter} onChange={(e) => setJobFilter(e.target.value)} aria-label="Position" style={{ flex: '0 1 230px' }}>
              <option value="all">All positions</option>
              {jobs.map((j) => <option key={j.id} value={j.id}>{j.title} ({appsFor(j.id).length})</option>)}
              <option value="general">General applications ({applications.filter((a) => !a.jobId).length})</option>
            </select>
          </div>

          {applications.length === 0 ? (
            <div className="empty-box">
              <span className="no-jobs-ic"><Icon name="users" size={24} /></span>
              <b>No applications yet</b>
              <span className="muted">They appear here as soon as someone applies on the Careers page.</span>
              <a href="/careers" target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm"><Icon name="external" size={14} />View the Careers page</a>
            </div>
          ) : rows.length === 0 ? (
            <div className="empty-box"><b>No applications match</b><button type="button" className="btn btn-outline btn-sm" onClick={() => { setStatus('all'); setJobFilter('all'); setQ(''); }}>Clear filters</button></div>
          ) : (
            <ul className="app-list">
              {rows.map((a) => (
                <li key={a.id}>
                  <button type="button" className={`app-row${a.status === 'New' ? ' unread' : ''}${openId === a.id ? ' selected' : ''}`} onClick={() => pick(a.id)}>
                    <span className="avatar avatar-sm">{initials(a.name)}</span>
                    <span className="stack grow" style={{ gap: 3, minWidth: 0 }}>
                      <span className="row gap-8" style={{ justifyContent: 'space-between' }}><b className="app-row-name">{a.name}</b><span className="muted nowrap app-when">{timeAgo(a.at)}</span></span>
                      <span className="app-row-job">{a.jobTitle}</span>
                      <span className="app-row-meta">
                        <AppBadge s={a.status} />
                        {a.experience && <span className="muted">{a.experience}</span>}
                        {a.city && <span className="muted">{a.city}</span>}
                        <span className="muted row gap-4" title={a.cvFile ? 'CV file attached' : a.cvLink ? 'CV link' : 'No CV'}><Icon name={a.cvFile ? 'doc' : 'link'} size={13} />{a.cvFile ? 'CV file' : a.cvLink ? 'CV link' : 'No CV'}</span>
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {tab === 'jobs' && (
        <section className="panel" style={{ overflow: 'visible' }}>
          {openJobs.length === 0 && (
            <div className="insight-note">
              <Icon name="briefcase" size={18} />
              <span>No job is open, so the Careers page shows <b>“No openings right now”</b> and invites people to send their CV.</span>
            </div>
          )}
          {jobs.length === 0 ? (
            <div className="empty-box">
              <span className="no-jobs-ic"><Icon name="briefcase" size={24} /></span>
              <b>No jobs yet</b>
              <span className="muted">Create a job to show it on the Careers page with its own Apply form.</span>
              <Link to="/admin/careers/jobs/new" className="btn btn-navy btn-sm"><Icon name="plus" size={15} />Create a job</Link>
            </div>
          ) : (
            <ul className="job-rows">
              {[...jobs].sort((a, b) => (jobState(a) === 'Open' ? 0 : 1) - (jobState(b) === 'Open' ? 0 : 1) || (b.createdAt || '').localeCompare(a.createdAt || '')).map((j) => {
                const st = jobState(j);
                const all = appsFor(j.id);
                const fresh = all.filter((a) => a.status === 'New').length;
                return (
                  <li key={j.id} className={`job-row${menu === j.id ? ' menu-open' : ''}`}>
                    <Link to={`/admin/careers/jobs/${j.id}`} className="job-row-main">
                      <span className="stack" style={{ gap: 4, minWidth: 0 }}>
                        <span className="row wrap gap-8"><b className="job-row-title">{j.title}</b><JobBadge job={j} /></span>
                        <span className="muted job-row-meta">{jobMeta(j) || 'No details yet'}</span>
                        <span className="muted job-row-meta">Posted {formatDate(j.createdAt)}{j.closesOn ? ` · ${st === 'Expired' ? 'closed' : 'closes'} ${formatDate(j.closesOn)}` : ''}</span>
                      </span>
                    </Link>
                    <button type="button" className="job-row-apps" onClick={() => { setJobFilter(j.id); setStatus('all'); setTab('apps'); }} title="See applications">
                      <b className="tnum">{all.length}</b><span>application{all.length === 1 ? '' : 's'}</span>
                      {fresh > 0 && <span className="job-new">{fresh} new</span>}
                    </button>
                    <span className="job-row-acts">
                      <Link to={`/admin/careers/jobs/${j.id}`} className="btn btn-outline btn-sm"><Icon name="edit" size={14} /><span className="btn-label">Edit</span></Link>
                      <span className="pub-menu">
                        <button type="button" className="icon-btn pub-act" aria-haspopup="menu" aria-expanded={menu === j.id} aria-label={`More actions for ${j.title}`} onClick={() => setMenu(menu === j.id ? null : j.id)}>⋯</button>
                        {menu === j.id && (
                          <span className="pub-menu-list" role="menu">
                            {st !== 'Draft' && <a role="menuitem" href={`/careers/${j.id}`} target="_blank" rel="noopener noreferrer"><Icon name="external" size={15} />View on website</a>}
                            {st === 'Open'
                              ? <button role="menuitem" type="button" onClick={() => setJobStatus(j, 'Closed')}><Icon name="lock" size={15} />Close job</button>
                              : <button role="menuitem" type="button" onClick={() => (st === 'Expired' ? window.alert('Change or clear the closing date in Edit to reopen this job.') : setJobStatus(j, 'Open'))}><Icon name="check" size={15} />{st === 'Draft' ? 'Publish' : 'Reopen'}</button>}
                            <button role="menuitem" type="button" onClick={() => duplicate(j)}><Icon name="doc" size={15} />Duplicate as draft</button>
                            <button role="menuitem" type="button" className="danger" onClick={() => remove(j)}><Icon name="trash" size={15} />Delete</button>
                          </span>
                        )}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      {current && (
        <ApplicationPanel key={current.id} app={current} job={jobs.find((j) => j.id === current.jobId)}
          onClose={() => pick(null)} pos={idx + 1} total={rows.length}
          onPrev={idx > 0 ? () => pick(rows[idx - 1].id) : null} onNext={idx >= 0 && idx < rows.length - 1 ? () => pick(rows[idx + 1].id) : null} />
      )}
      {flash}
    </>
  );
}

/* ---------- Job editor ---------- */
const EMPTY_JOB = { title: '', summary: '', type: 'Full time', workMode: 'On-site', location: 'Ghaziabad / Delhi NCR', experience: '', openings: 1, closesOn: '', status: 'Open', description: '', responsibilities: '', requirements: '' };

export function JobEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { jobs, applications, saveJob, deleteJob } = useData();
  const existing = jobs.find((j) => j.id === id);
  const isNew = id === 'new';
  const [f, setF] = useState(() => (existing ? { ...EMPTY_JOB, ...existing } : EMPTY_JOB));
  const [tried, setTried] = useState(false);
  const [flash, setFlash] = useFlash();
  const put = (patch) => setF((x) => ({ ...x, ...patch }));
  const set = (k) => (e) => put({ [k]: e.target.value });
  // Only the fields on the form count (not the saved/created times).
  const base = existing ? { ...EMPTY_JOB, ...existing } : EMPTY_JOB;
  const dirty = Object.keys(EMPTY_JOB).some((k) => String(f[k] ?? '').trim() !== String(base[k] ?? '').trim());

  useEffect(() => {
    if (!dirty) return undefined;
    const h = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  if (!isNew && !existing) {
    return (
      <>
        <AdminHeader title="Job not found" />
        <div className="panel panel-pad stack gap-12" style={{ maxWidth: 520 }}><p className="muted">This job may have been deleted.</p><Link to="/admin/careers?tab=jobs" className="btn btn-outline btn-sm" style={{ alignSelf: 'flex-start' }}>Back to jobs</Link></div>
      </>
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  const errors = {
    title: !f.title.trim() && 'Give the job a title.',
    summary: !f.summary.trim() && 'Add a one-line summary — it shows on the job card.',
    location: !f.location.trim() && 'Add a location.',
    closesOn: f.closesOn && f.closesOn < today && f.status === 'Open' && 'This date has passed, so the job would show as closed. Pick a later date or clear it.',
  };
  const bad = Object.values(errors).some(Boolean);
  const checks = [
    ['Title and summary', f.title.trim() && f.summary.trim()],
    ['About the role', f.description.trim().length > 40],
    ['At least 3 responsibilities', lines(f.responsibilities).length >= 3],
    ['At least 3 requirements', lines(f.requirements).length >= 3],
  ];

  const save = (andView = false) => {
    setTried(true);
    if (bad) { setFlash('Please fix the highlighted fields'); setTimeout(() => document.querySelector('[aria-invalid="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 30); return; }
    const clean = { ...f, title: f.title.trim(), summary: f.summary.trim(), location: f.location.trim(), experience: f.experience.trim(), openings: Math.max(1, Number(f.openings) || 1) };
    const newId = saveJob(clean);
    setF(clean);
    if (andView) window.open(`/careers/${newId}`, '_blank', 'noopener');
    setFlash(clean.status === 'Open' ? 'Saved — live on the Careers page' : clean.status === 'Draft' ? 'Saved as draft (not on the website)' : 'Saved — closed, not on the Careers page');
    if (isNew) navigate(`/admin/careers/jobs/${newId}`, { replace: true });
  };
  const remove = () => {
    const n = applications.filter((a) => a.jobId === id).length;
    if (!window.confirm(`Delete “${f.title || 'this job'}”?${n ? ` Its ${n} application${n === 1 ? '' : 's'} will be kept.` : ''}`)) return;
    deleteJob(id); navigate('/admin/careers?tab=jobs');
  };
  const e = (k) => tried && errors[k] && <span className="error-text">{errors[k]}</span>;
  const inv = (k) => tried && !!errors[k];

  return (
    <>
      <AdminHeader title={isNew ? 'New job' : 'Edit job'} subtitle={isNew ? 'It appears on the Careers page with its own Apply form' : `${(() => { const n = applications.filter((a) => a.jobId === id).length; return `${n} application${n === 1 ? '' : 's'}`; })()} · last saved ${timeAgo(existing.updatedAt)}`}>
        <Link to="/admin/careers?tab=jobs" className="btn btn-outline btn-sm"><Icon name="back" size={15} /><span className="btn-label">All jobs</span></Link>
      </AdminHeader>

      <div className="editor-mobile-bar job-mobile-bar">
        <Link to="/admin/careers?tab=jobs" className="btn btn-outline btn-sm"><Icon name="back" size={15} />Jobs</Link>
        <select className={`input input-sm job-st-${f.status.toLowerCase()}`} value={f.status} onChange={set('status')} aria-label="Status">
          <option value="Open">Open</option><option value="Draft">Draft</option><option value="Closed">Closed</option>
        </select>
        <button type="button" className="btn btn-navy btn-sm" onClick={() => save(false)} disabled={!dirty && !isNew}>{isNew ? 'Create' : dirty ? 'Save' : 'Saved'}</button>
      </div>

      <div className="job-editor">
        <div className="stack gap-20" style={{ minWidth: 0 }}>
          <section className="panel panel-pad stack gap-16">
            <label className="field"><span>Job title</span>
              <input className="input" value={f.title} onChange={set('title')} placeholder="e.g. Associate Advocate — Intellectual Property" aria-invalid={inv('title')} autoFocus={isNew} />{e('title')}
            </label>
            <label className="field"><span>One-line summary</span>
              <input className="input" value={f.summary} onChange={set('summary')} maxLength={200} placeholder="What the role is about, in one sentence" aria-invalid={inv('summary')} />
              <span className="muted" style={{ fontSize: 12, textAlign: 'right' }}>{f.summary.length}/200</span>{e('summary')}
            </label>
            <div className="grid-form-3">
              <label className="field"><span>Job type</span><select className="input" value={f.type} onChange={set('type')}>{JOB_TYPES.map((t) => <option key={t}>{t}</option>)}</select></label>
              <label className="field"><span>Work mode</span><select className="input" value={f.workMode} onChange={set('workMode')}>{WORK_MODES.map((t) => <option key={t}>{t}</option>)}</select></label>
              <label className="field"><span>Number of openings</span><input className="input" type="number" min={1} max={50} value={f.openings} onChange={set('openings')} /></label>
            </div>
            <div className="grid-form-2">
              <label className="field"><span>Location</span><input className="input" value={f.location} onChange={set('location')} aria-invalid={inv('location')} />{e('location')}</label>
              <label className="field"><span>Experience</span>
                <input className="input" list="exp-list" value={f.experience} onChange={set('experience')} placeholder="e.g. 1–3 years" />
                <datalist id="exp-list">{EXPERIENCE.map((x) => <option key={x} value={x} />)}</datalist>
              </label>
            </div>
          </section>

          <section className="panel panel-pad stack gap-16">
            <label className="field"><span>About the role</span>
              <textarea className="input" rows={5} value={f.description} onChange={set('description')} placeholder="Who the role is for, the team they join and what makes it interesting. Leave a blank line between paragraphs." />
            </label>
            <label className="field"><span>What they will do</span>
              <textarea className="input" rows={5} value={f.responsibilities} onChange={set('responsibilities')} placeholder={'One per line, e.g.\nDraft and file trademark applications\nReply to examination reports'} />
              <span className="muted" style={{ fontSize: 12 }}>One item per line · {lines(f.responsibilities).length} items</span>
            </label>
            <label className="field"><span>What we are looking for</span>
              <textarea className="input" rows={5} value={f.requirements} onChange={set('requirements')} placeholder={'One per line, e.g.\nLL.B. and Bar Council enrolment\n1–3 years in IP practice'} />
              <span className="muted" style={{ fontSize: 12 }}>One item per line · {lines(f.requirements).length} items</span>
            </label>
          </section>
        </div>

        <aside className="stack gap-16 job-editor-side">
          <section className="panel panel-pad stack gap-12">
            <span className="app-label">Status</span>
            <div className="seg job-status-seg" role="group" aria-label="Job status">
              {[['Open', 'Open'], ['Draft', 'Draft'], ['Closed', 'Closed']].map(([v, l]) => <button key={v} type="button" className={f.status === v ? 'on' : ''} aria-pressed={f.status === v} onClick={() => put({ status: v })}>{l}</button>)}
            </div>
            <span className="muted" style={{ fontSize: 13, lineHeight: 1.5 }}>
              {f.status === 'Open' ? 'Shown on the Careers page and open for applications.' : f.status === 'Draft' ? 'Not on the website yet. Publish when it’s ready.' : 'Taken down. Its page says the position is closed.'}
            </span>
            <label className="field"><span>Closing date (optional)</span>
              <input className="input input-sm" type="date" value={f.closesOn} onChange={set('closesOn')} aria-invalid={inv('closesOn')} />
              {errors.closesOn ? (tried && <span className="error-text">{errors.closesOn}</span>) : <span className="muted" style={{ fontSize: 12 }}>The job closes by itself after this date.</span>}
            </label>
            <div className="row wrap gap-8">
              <button type="button" className="btn btn-navy btn-sm" onClick={() => save(false)} disabled={!dirty && !isNew}><Icon name="check" size={15} />{isNew ? 'Create job' : 'Save'}</button>
              {f.status !== 'Draft' && <button type="button" className="btn btn-outline btn-sm" onClick={() => save(true)}>Save &amp; view</button>}
            </div>
            {dirty && !isNew && <span className="muted" style={{ fontSize: 12 }}>Unsaved changes</span>}
          </section>

          <section className="panel panel-pad stack gap-10">
            <span className="app-label">Ready to post?</span>
            <ul className="job-checks">
              {checks.map(([l, ok]) => <li key={l} className={ok ? 'ok' : ''}><Icon name={ok ? 'check' : 'clock'} size={14} />{l}</li>)}
            </ul>
          </section>

          <section className="panel panel-pad stack gap-10">
            <span className="app-label">Preview</span>
            <div className="job-card job-card-preview" aria-hidden="true">
              <b className="display job-title">{f.title || 'Job title'}</b>
              <span className="job-chips">{[f.type, f.workMode, f.location, f.experience].filter(Boolean).map((v) => <span key={v}>{v}</span>)}</span>
              <span className="muted job-sum">{f.summary || 'One-line summary'}</span>
            </div>
          </section>

          {!isNew && <button type="button" className="btn btn-danger btn-sm" style={{ alignSelf: 'flex-start' }} onClick={remove}><Icon name="trash" size={14} />Delete job</button>}
        </aside>
      </div>
      {flash}
    </>
  );
}
