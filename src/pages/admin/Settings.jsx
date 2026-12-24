import { useEffect, useRef, useState } from 'react';
import useNarrow from '../../lib/useNarrow';
import { Link } from 'react-router-dom';
import Icon from '../../components/Icon';
import { AdminHeader } from './AdminLayout';
import { SaveBar, Toggle, useFlash } from './common';
import { useDraft } from './SettingsPages';
import { useData } from '../../state/DataContext';
import { useAuth } from '../../state/AuthContext';
import { initials, isEmail, isPhone } from '../../lib/utils';

const SECTIONS = [['firm', 'Firm details', 'building'], ['team', 'Team on the website', 'users'], ['lawyers', 'Lawyers', 'briefcase'], ['website', 'Website', 'globe'], ['data', 'Backup & data', 'lock']];
const hasPlaceholder = (s = '') => /\[[^\]]*\]/.test(s);

/* Shrink an uploaded photo to 320px so it fits comfortably in browser storage. */
function readPhoto(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const size = 320;
      const scale = Math.min(1, size / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale); c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

/* A settings card. On phones it collapses to a one-line summary and opens on tap. */
function Section({ id, title, text, action, children, acc }) {
  if (acc?.narrow) {
    const open = acc.open === id;
    return (
      <section className={`panel settings-section acc${open ? ' open' : ''}`} id={`set-${id}`}>
        <button type="button" className="acc-head" aria-expanded={open} aria-controls={`set-${id}-body`} onClick={() => acc.toggle(id)}>
          <span className="stack grow" style={{ gap: 3, minWidth: 0 }}>
            <span className="row gap-8"><h2>{title}</h2>{acc.alert?.[id] && <span className="badge badge-warn">Check</span>}</span>
            {!open && <span className="muted acc-sum">{acc.summary[id]}</span>}
          </span>
          <span className="acc-chev" aria-hidden="true"><Icon name="back" size={16} /></span>
        </button>
        {open && (
          <div className="settings-body" id={`set-${id}-body`}>
            {text && <span className="muted" style={{ fontSize: 13 }}>{text}</span>}
            {action && <div>{action}</div>}
            {children}
          </div>
        )}
      </section>
    );
  }
  return (
    <section className="panel settings-section" id={`set-${id}`}>
      <div className="panel-head">
        <span className="stack gap-6"><h2>{title}</h2>{text && <span className="muted" style={{ fontSize: 13 }}>{text}</span>}</span>
        {action}
      </div>
      <div className="settings-body">{children}</div>
    </section>
  );
}

function MemberCard({ m, i, count, onChange, onMove, onRemove, onFlash }) {
  const fileRef = useRef(null);
  const upload = async (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { onFlash('Please choose an image file'); return; }
    try { onChange({ photo: await readPhoto(file) }); } catch { onFlash('Could not read that image'); }
    fileRef.current.value = '';
  };
  const narrow = useNarrow();
  const [open, setOpen] = useState(!m.name.trim());
  const [broken, setBroken] = useState('');
  const face = m.photo && broken !== m.photo
    ? <img src={m.photo} alt="" onError={() => setBroken(m.photo)} />
    : <span className="avatar">{initials(m.name) || '?'}</span>;
  if (narrow && !open) {
    return (
      <button type="button" className="member-sum" data-member={i} aria-expanded="false" onClick={() => setOpen(true)}>
        <span className="member-face">{face}</span>
        <span className="stack grow" style={{ gap: 2, minWidth: 0 }}>
          <b>{m.name || 'Unnamed member'}</b>
          <span className="muted">{m.role || 'No role yet'}</span>
        </span>
        <span className="acc-chev" aria-hidden="true"><Icon name="back" size={14} /></span>
      </button>
    );
  }
  return (
    <div className="member-card" data-member={i}>
      {narrow && (
        <button type="button" className="member-sum open" aria-expanded="true" onClick={() => setOpen(false)}>
          <span className="stack grow" style={{ gap: 2, minWidth: 0 }}><b>{m.name || 'Unnamed member'}</b></span>
          <span className="muted" style={{ fontSize: 12 }}>Done</span>
          <span className="acc-chev" aria-hidden="true" style={{ transform: 'rotate(90deg)' }}><Icon name="back" size={14} /></span>
        </button>
      )}
      <div className="member-photo">
        {face}
        <button type="button" className="btn btn-outline btn-sm" onClick={() => fileRef.current?.click()}><Icon name="upload" size={14} />{m.photo ? 'Change' : 'Photo'}</button>
        {m.photo && <button type="button" className="link-btn" style={{ fontSize: 12 }} onClick={() => onChange({ photo: '' })}>Remove photo</button>}
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => upload(e.target.files[0])} />
      </div>
      <div className="stack gap-10 grow" style={{ minWidth: 0 }}>
        <div className="grid-form-2">
          <label className="field"><span>Name</span><input className="input input-sm" value={m.name} onChange={(e) => onChange({ name: e.target.value })} aria-invalid={!m.name.trim()} /></label>
          <label className="field"><span>Role</span><input className="input input-sm" value={m.role} onChange={(e) => onChange({ role: e.target.value })} placeholder="Advocate · Practice area" /></label>
        </div>
        <label className="field"><span>Short bio</span>
          <textarea className="input input-sm" rows={3} maxLength={280} value={m.bio} onChange={(e) => onChange({ bio: e.target.value })} />
          <span className="muted" style={{ fontSize: 12, textAlign: 'right' }}>{(m.bio || '').length}/280</span>
        </label>
        <div className="row gap-8 member-ctrls">
          <span className="muted" style={{ fontSize: 12 }}><span className="hide-sm">Position </span>{i + 1} of {count}</span>
          <button type="button" className="icon-btn pub-act" disabled={i === 0} onClick={() => onMove(-1)} aria-label="Move up" title="Move up"><span style={{ display: 'inline-flex', transform: 'rotate(90deg)' }}><Icon name="back" size={15} /></span></button>
          <button type="button" className="icon-btn pub-act" disabled={i === count - 1} onClick={() => onMove(1)} aria-label="Move down" title="Move down"><span style={{ display: 'inline-flex', transform: 'rotate(-90deg)' }}><Icon name="back" size={15} /></span></button>
          <button type="button" className="btn btn-danger btn-sm" style={{ marginLeft: 'auto' }} onClick={onRemove}><Icon name="trash" size={14} />Remove</button>
        </div>
      </div>
    </div>
  );
}

export function Settings() {
  const data = useData();
  const { leads, publications, subscribers, resetDemo, restoreData } = data;
  const { user } = useAuth();
  const { draft, setDraft, dirty, save, reset } = useDraft(['phone', 'email', 'address', 'hours', 'lawyers', 'team', 'disclaimerEnabled']);
  const [flash, setFlash] = useFlash();
  const [newLawyer, setNewLawyer] = useState('');
  const narrow = useNarrow();
  const [openSec, setOpenSec] = useState(null);
  const [showChecks, setShowChecks] = useState(false);
  const backupRef = useRef(null);
  const put = (patch) => setDraft({ ...draft, ...patch });
  const team = draft.team || [];
  const lawyers = draft.lawyers || [];
  const setMember = (i, patch) => put({ team: team.map((m, j) => (j === i ? { ...m, ...patch } : m)) });
  const moveMember = (i, dir) => { const next = [...team]; [next[i], next[i + dir]] = [next[i + dir], next[i]]; put({ team: next }); };

  const errors = {
    phone: !isPhone(draft.phone || '') && 'Enter a full phone number with country code.',
    email: !isEmail(draft.email || '') && 'Enter a valid email address.',
    address: !draft.address?.trim() && 'The address is shown in the footer and on the Contact page.',
  };
  const hasErrors = Object.values(errors).some(Boolean);

  // A quick health check of what visitors see.
  const checks = [
    ['Phone and email are valid', !errors.phone && !errors.email, 'firm'],
    ['Address has no placeholder text', draft.address?.trim() && !hasPlaceholder(draft.address), 'firm'],
    ['Opening hours are set', !!draft.hours?.trim(), 'firm'],
    ['Every team member has a role and bio', team.length > 0 && team.every((m) => m.role?.trim() && m.bio?.trim()), 'team'],
    ['At least one lawyer can take leads', lawyers.length > 0, 'lawyers'],
    ['Bar Council disclaimer is on', draft.disclaimerEnabled !== false, 'website'],
  ];
  const done = checks.filter((c) => c[1]).length;

  // Add a blank member, then bring it into view with the cursor in "Name".
  const [newMember, setNewMember] = useState(-1);
  const addMember = () => {
    put({ team: [...team, { name: '', role: '', bio: '', photo: '' }] });
    setNewMember(team.length);
  };
  useEffect(() => {
    if (newMember < 0) return;
    const card = document.querySelector(`#set-team [data-member="${newMember}"]`);
    card?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    card?.querySelector('.field input')?.focus({ preventScroll: true });
    setNewMember(-1);
  }, [newMember]);

  const onSave = () => {
    if (hasErrors) { setFlash('Please fix the highlighted fields'); return; }
    // A member with details but no name would vanish on save: ask for the name instead.
    const unnamed = team.findIndex((m) => !m.name.trim() && (m.role?.trim() || m.bio?.trim() || m.photo));
    if (unnamed >= 0) {
      setFlash('Add a name for the new team member before saving');
      setOpenSec('team');
      setNewMember(unnamed);
      return;
    }
    const blank = team.some((m) => !m.name.trim());
    const cleanTeam = team.filter((m) => m.name.trim()).map((m) => ({ ...m, name: m.name.trim(), role: m.role.trim(), bio: m.bio.trim() }));
    const cleanLawyers = lawyers.map((x) => x.trim()).filter(Boolean);
    save({ team: cleanTeam, lawyers: cleanLawyers, phone: draft.phone.trim(), email: draft.email.trim() });
    setDraft({ ...draft, team: cleanTeam, lawyers: cleanLawyers, phone: draft.phone.trim(), email: draft.email.trim() });
    setFlash(blank ? 'Saved — the empty team member was left out' : 'Settings saved — live on the website');
  };

  const workload = (name) => leads.filter((l) => l.assignee === name && l.st !== 'Closed' && l.st !== 'Converted').length;
  const addLawyer = (e) => {
    e.preventDefault();
    const n = newLawyer.trim();
    if (!n) return;
    if (lawyers.some((x) => x.toLowerCase() === n.toLowerCase())) { setFlash('Already in the list'); return; }
    put({ lawyers: [...lawyers, n] }); setNewLawyer('');
  };
  const removeLawyer = (name) => {
    const open = workload(name);
    if (open && !window.confirm(`${name} has ${open} open lead${open > 1 ? 's' : ''}. Remove anyway? Those leads keep the name but it won't be offered for new assignments.`)) return;
    put({ lawyers: lawyers.filter((x) => x !== name) });
  };

  const backup = () => {
    const { leads: l, publications: p, subscribers: s, settings } = data;
    const blob = new Blob([JSON.stringify({ app: 'yns-admin', savedAt: new Date().toISOString(), leads: l, publications: p, subscribers: s, settings }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `yns-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    setFlash('Backup downloaded');
  };
  const restore = async (file) => {
    if (!file) return;
    backupRef.current.value = '';
    let obj;
    try { obj = JSON.parse(await file.text()); } catch { setFlash('That file is not a backup'); return; }
    if (!window.confirm(`Replace everything in this browser with the backup${obj.savedAt ? ` from ${new Date(obj.savedAt).toLocaleString('en-IN')}` : ''}?`)) return;
    if (restoreData(obj)) { setFlash('Backup restored'); setTimeout(() => window.location.reload(), 600); } else setFlash('That file is not a backup');
  };

  const go = (id) => {
    if (narrow) setOpenSec(id);
    setTimeout(() => document.getElementById(`set-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
  };
  const acc = {
    narrow,
    open: openSec,
    toggle: (id) => { setOpenSec(openSec === id ? null : id); if (openSec !== id) setTimeout(() => document.getElementById(`set-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30); },
    alert: { firm: hasErrors || !draft.hours?.trim(), team: !(team.length > 0 && team.every((m) => m.role?.trim() && m.bio?.trim())), lawyers: lawyers.length === 0 },
    summary: {
      firm: [draft.phone, draft.email].filter(Boolean).join(' · ') || 'Phone, email, address and hours',
      team: team.length ? `${team.length} on the website: ${team.map((m) => m.name || 'Unnamed').join(', ')}` : 'Nobody added yet',
      lawyers: lawyers.length ? `${lawyers.length} lawyer${lawyers.length === 1 ? '' : 's'}: ${lawyers.join(', ')}` : 'No lawyers yet',
      website: `Bar Council disclaimer ${draft.disclaimerEnabled !== false ? 'on' : 'off'}`,
      data: `${leads.length} leads · ${publications.length} blogs · ${subscribers.length} subscribers`,
    },
  };

  return (
    <>
      <AdminHeader title="Settings" subtitle="Firm details, team and lawyers shown on the website">
        <button type="button" className="btn btn-navy btn-sm hide-sm" disabled={!dirty} onClick={onSave}>Save changes</button>
      </AdminHeader>

      <div className="settings-layout">
        <aside className="settings-nav">
          <nav aria-label="Settings sections" className="panel hide-sm">
            {SECTIONS.map(([id, label, icon]) => (
              <button key={id} type="button" onClick={() => go(id)}><Icon name={icon} size={16} />{label}</button>
            ))}
          </nav>
          <div className="panel settings-health">
            {narrow ? (
              <button type="button" className="health-toggle" aria-expanded={showChecks || done < checks.length} onClick={() => setShowChecks(!showChecks)}>
                <span className={`health-ic${done === checks.length ? ' ok' : ''}`}><Icon name={done === checks.length ? 'check' : 'clock'} size={14} /></span>
                <span className="grow"><b>Website details</b> <span className="muted">· {done} of {checks.length} complete</span></span>
                <span className="acc-chev" aria-hidden="true" style={{ transform: `rotate(${showChecks || done < checks.length ? 90 : -90}deg)` }}><Icon name="back" size={14} /></span>
              </button>
            ) : <b style={{ fontSize: 14 }}>Website details</b>}
            <span className="health-meter" aria-hidden="true"><span style={{ width: `${(done / checks.length) * 100}%` }} /></span>
            {!narrow && <span className="muted" style={{ fontSize: 12 }}>{done} of {checks.length} complete</span>}
            {(!narrow || showChecks || done < checks.length) && <ul>
              {checks.map(([label, ok, sec]) => (
                <li key={label} className={ok ? 'ok' : 'todo'}>
                  <Icon name={ok ? 'check' : 'clock'} size={14} />
                  {ok ? <span>{label}</span> : <button type="button" className="link-btn" onClick={() => go(sec)}>{label}</button>}
                </li>
              ))}
            </ul>}
          </div>
        </aside>

        <div className="stack gap-20" style={{ minWidth: 0 }}>
          <Section acc={acc} id="firm" title="Firm details" text="Shown in the footer, on the Contact page and to Google">
            <div className="grid-form-2">
              <label className="field"><span>Phone</span>
                <input className="input input-sm" inputMode="tel" value={draft.phone} aria-invalid={!!errors.phone} onChange={(e) => put({ phone: e.target.value })} />
                {errors.phone && <span className="error-text">{errors.phone}</span>}
              </label>
              <label className="field"><span>Email</span>
                <input className="input input-sm" type="email" value={draft.email} aria-invalid={!!errors.email} onChange={(e) => put({ email: e.target.value })} />
                {errors.email && <span className="error-text">{errors.email}</span>}
              </label>
            </div>
            <label className="field"><span>Office address</span>
              <textarea className="input input-sm" rows={3} value={draft.address} aria-invalid={!!errors.address} onChange={(e) => put({ address: e.target.value })} />
              {errors.address ? <span className="error-text">{errors.address}</span>
                : <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(draft.address)}`} target="_blank" rel="noopener noreferrer" style={{ fontSize: 13 }}>Check it on Google Maps →</a>}
            </label>
            <label className="field"><span>Opening hours</span><input className="input input-sm" value={draft.hours} onChange={(e) => put({ hours: e.target.value })} placeholder="Mon–Sat, 10:00–19:00 IST" /></label>
            <div className="contact-preview hide-sm" aria-label="Preview of the contact block">
              <span className="muted" style={{ fontSize: 12, fontWeight: 600, letterSpacing: '.04em', textTransform: 'uppercase' }}>Preview</span>
              <span className="row gap-8"><Icon name="phone" size={15} />{draft.phone || '—'}</span>
              <span className="row gap-8"><Icon name="mail" size={15} />{draft.email || '—'}</span>
              <span className="row gap-8" style={{ alignItems: 'flex-start' }}><Icon name="pin" size={15} /><span>{draft.address || '—'}</span></span>
              <span className="row gap-8"><Icon name="clock" size={15} />{draft.hours || '—'}</span>
            </div>
          </Section>

          <Section acc={acc} id="team" title="Team on the website" text="Shown on the Home and About pages, in this order"
            action={<button type="button" className="btn btn-outline btn-sm" onClick={addMember}><Icon name="plus" size={15} />Add member</button>}>
            {team.length === 0 && <p className="muted" style={{ fontSize: 14 }}>No team members yet. The website shows the default team until you add one.</p>}
            {team.map((m, i) => (
              <MemberCard key={i} m={m} i={i} count={team.length} onFlash={setFlash}
                onChange={(patch) => setMember(i, patch)} onMove={(dir) => moveMember(i, dir)}
                onRemove={() => { if (window.confirm(`Remove ${m.name || 'this member'} from the website?`)) put({ team: team.filter((_, j) => j !== i) }); }} />
            ))}
          </Section>

          <Section acc={acc} id="lawyers" title="Lawyers" text="Offered for “Assign to” on leads and as “Author” on blogs">
            <ul className="lawyer-list">
              {lawyers.map((n) => (
                <li key={n}>
                  <span className="avatar avatar-sm">{initials(n.replace(/^(Adv\.|Advocate|Ms\.|Mr\.)\s+/, ''))}</span>
                  <span className="stack grow" style={{ gap: 2, minWidth: 0 }}>
                    <b>{n}</b>
                    <span className="muted" style={{ fontSize: 12 }}>
                      <Link to="/admin/leads">{workload(n)} open lead{workload(n) === 1 ? '' : 's'}</Link> · {publications.filter((p) => p.author === n).length} blog{publications.filter((p) => p.author === n).length === 1 ? '' : 's'}
                    </span>
                  </span>
                  <button type="button" className="icon-btn pub-act" style={{ color: 'var(--danger)' }} onClick={() => removeLawyer(n)} aria-label={`Remove ${n}`} title="Remove"><Icon name="close" size={15} /></button>
                </li>
              ))}
              {lawyers.length === 0 && <li className="muted">No lawyers yet — leads can't be assigned.</li>}
            </ul>
            <form className="row gap-8" onSubmit={addLawyer}>
              <input className="input input-sm grow" value={newLawyer} onChange={(e) => setNewLawyer(e.target.value)} placeholder="e.g. Adv. Priya Sharma" aria-label="New lawyer's name" />
              <button type="submit" className="btn btn-outline btn-sm" disabled={!newLawyer.trim()}><Icon name="plus" size={15} />Add</button>
            </form>
          </Section>

          <Section acc={acc} id="website" title="Website" text="Rules that apply to every visitor">
            <div className="setting-list flush">
              <Toggle checked={draft.disclaimerEnabled !== false} onChange={(v) => put({ disclaimerEnabled: v })} label="Bar Council of India disclaimer"
                hint="Visitors confirm “I agree” once before using the website. Recommended: Bar Council rules restrict advocates from advertising." />
            </div>
            {draft.disclaimerEnabled === false && <p className="note" style={{ background: 'var(--warn-bg)', color: 'var(--warn)' }}>With the disclaimer off, visitors land on the site directly. Check with the partners before publishing this change.</p>}
            <p className="muted" style={{ fontSize: 13 }}>The chatbot, WhatsApp number and enquiry pop-up are on the <Link to="/admin/chatbot">Chatbot &amp; WhatsApp</Link> page.</p>
          </Section>

          <Section acc={acc} id="data" title="Backup & data" text="Everything in this admin is stored in this browser only">
            <div className="data-stats">
              <span><b>{leads.length}</b> leads</span><span><b>{publications.length}</b> blogs</span><span><b>{subscribers.length}</b> subscribers</span>
            </div>
            <p className="muted" style={{ fontSize: 14 }}>Download a backup regularly. If the browser data is cleared, or you switch computers, restore it from the file.</p>
            <div className="row wrap gap-8">
              <button type="button" className="btn btn-navy btn-sm" onClick={backup}><Icon name="upload" size={15} />Download backup</button>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => backupRef.current?.click()}>Restore from backup…</button>
              <input ref={backupRef} type="file" accept="application/json,.json" hidden onChange={(e) => restore(e.target.files[0])} />
            </div>
            <div className="danger-zone">
              <span className="stack grow" style={{ gap: 2 }}><b>Reset to sample data</b><span className="muted" style={{ fontSize: 13 }}>Deletes all leads, blogs, subscribers, settings and added people in this browser.</span></span>
              <button type="button" className="btn btn-danger btn-sm"
                onClick={() => { if (window.confirm('Reset everything to the sample data? Download a backup first — this cannot be undone.')) { resetDemo(); window.location.reload(); } }}>Reset</button>
            </div>
            {user?.email && <p className="muted" style={{ fontSize: 12 }}>Signed in as {user.email}.</p>}
          </Section>
        </div>
      </div>

      <SaveBar dirty={dirty} onSave={onSave} onDiscard={reset} />
      {flash}
    </>
  );
}
