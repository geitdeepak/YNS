import { useEffect, useState } from 'react';
import Icon from '../../components/Icon';
import { AdminHeader } from './AdminLayout';
import { Toggle, useFlash } from './common';
import { useData } from '../../state/DataContext';
import { useAuth } from '../../state/AuthContext';
import { AREAS, OWNER_ROLE, hashPassword, passwordProblem, tempPassword } from '../../lib/access';
import { initials, isEmail, timeAgo } from '../../lib/utils';

const roleAreas = (role) => (role?.id === OWNER_ROLE ? AREAS.map(([k]) => k) : role?.areas || []);

/* One cell of the access table: yes, assigned leads only, or no. Shape and text, not colour alone. */
function Perm({ level }) {
  if (level === 'all') return <span className="perm yes" title="Full access"><Icon name="check" size={14} /><span className="sr">Full access</span></span>;
  if (level === 'own') return <span className="perm part" title="Only leads assigned to them"><Icon name="user" size={13} />Assigned</span>;
  return <span className="perm no" title="No access"><span className="sr">No access</span></span>;
}

/* Who can do what, at a glance: areas down the side, roles across the top. */
function AccessMatrix({ roles, counts, onEdit }) {
  const level = (r, k) => (!roleAreas(r).includes(k) ? 'none' : k === 'leads' && r.leadScope === 'own' && r.id !== OWNER_ROLE ? 'own' : 'all');
  return (
    <section className="panel hide-sm access-panel">
      <div className="panel-head">
        <span className="stack gap-6"><h2>Who can do what</h2><span className="muted" style={{ fontSize: 13 }}>Each person gets the access of their role. Everyone can open the Dashboard.</span></span>
        <span className="perm-legend" aria-hidden="true">
          <span><Perm level="all" />Full access</span>
          <span><Perm level="own" />Own leads</span>
          <span><Perm level="none" />No access</span>
        </span>
      </div>
      <div className="table-wrap">
        <table className="access-matrix">
          <thead>
            <tr>
              <th scope="col" className="am-area">Area</th>
              {roles.map((r) => {
                const n = counts[r.id] || 0;
                const areas = roleAreas(r).length;
                return (
                  <th key={r.id} scope="col">
                    <span className="am-role">
                      <b>{r.name}{r.locked && <Icon name="lock" size={12} />}</b>
                      <span>{n} {n === 1 ? 'person' : 'people'} · {areas}/{AREAS.length} areas</span>
                      {!r.locked && <button type="button" className="am-edit" onClick={() => onEdit(r.id)} aria-label={`Edit ${r.name}`}><Icon name="edit" size={12} />Edit</button>}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {AREAS.map(([k, label, text, icon]) => (
              <tr key={k}>
                <th scope="row" className="am-area">
                  <span className="am-area-in">
                    <span className="am-ic"><Icon name={icon} size={16} /></span>
                    <span className="stack" style={{ gap: 2, minWidth: 0 }}><b>{label}</b><span>{text}</span></span>
                  </span>
                </th>
                {roles.map((r) => <td key={r.id}><Perm level={level(r, k)} /></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/* Add or edit a person. */
function PersonForm({ person, roles, lawyers, users, isSelf, onSave, onCancel }) {
  const adding = !person.id;
  const [f, setF] = useState({ name: '', email: '', roleId: roles.find((r) => r.id !== OWNER_ROLE)?.id || '', lawyer: '', ...person });
  const [pw, setPw] = useState(adding ? tempPassword() : '');
  const [tried, setTried] = useState(false);
  const put = (patch) => setF((x) => ({ ...x, ...patch }));
  const role = roles.find((r) => r.id === f.roleId);
  const isOwner = person.roleId === OWNER_ROLE;
  const email = f.email.trim().toLowerCase();
  const errors = {
    name: !f.name.trim() ? 'Enter their name.' : '',
    email: !isEmail(email) ? 'Enter a valid email address.' : users.some((u) => u.id !== person.id && u.email.toLowerCase() === email) ? 'Someone already uses this email.' : '',
    pw: adding ? passwordProblem(pw) : '',
  };
  const ok = !errors.name && !errors.email && !errors.pw;
  const submit = (e) => {
    e.preventDefault();
    setTried(true);
    if (!ok) return;
    const emailChanged = !adding && email !== person.email.toLowerCase();
    if (emailChanged && !window.confirm('Changing the email also resets their password to a new temporary one. Continue?')) return;
    const newPw = adding ? pw : emailChanged ? tempPassword() : '';
    onSave({ ...f, name: f.name.trim(), email, ...(newPw ? { pass: hashPassword(email, newPw), mustChange: true } : {}) }, newPw);
  };
  const scopeOwn = role && role.id !== OWNER_ROLE && roleAreas(role).includes('leads') && role.leadScope === 'own';

  return (
    <form className="person-form stack gap-12" onSubmit={submit} noValidate>
      <div className="grid-form-2">
        <label className="field"><span>Name</span>
          <input className="input input-sm" value={f.name} onChange={(e) => put({ name: e.target.value })} aria-invalid={tried && !!errors.name} autoFocus={adding} />
          {tried && errors.name && <span className="error-text">{errors.name}</span>}
        </label>
        <label className="field"><span>Email (used to sign in)</span>
          <input className="input input-sm" type="email" value={f.email} onChange={(e) => put({ email: e.target.value })} aria-invalid={tried && !!errors.email} />
          {tried && errors.email && <span className="error-text">{errors.email}</span>}
        </label>
      </div>
      <div className="grid-form-2">
        <label className="field"><span>Role</span>
          {isOwner || isSelf
            ? <><input className="input input-sm" value={role?.name || ''} disabled /><span className="muted" style={{ fontSize: 12 }}>{isOwner ? 'The owner always has full access.' : 'You can’t change your own role.'}</span></>
            : <>
              <select className="input input-sm" value={f.roleId} onChange={(e) => put({ roleId: e.target.value })}>
                {roles.filter((r) => r.id !== OWNER_ROLE).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
              {role && <span className="muted" style={{ fontSize: 12 }}>{role.description || `Can open: ${roleAreas(role).map((k) => AREAS.find(([a]) => a === k)?.[1]).join(', ') || 'nothing yet'}`}</span>}
            </>}
        </label>
        {scopeOwn && (
          <label className="field"><span>Their name in the Lawyers list</span>
            <select className="input input-sm" value={f.lawyer} onChange={(e) => put({ lawyer: e.target.value })}>
              <option value="">Same as their name</option>
              {lawyers.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
            <span className="muted" style={{ fontSize: 12 }}>They see only the leads assigned to this name.</span>
          </label>
        )}
        {adding && (
          <label className="field"><span>Temporary password</span>
            <span className="row gap-8">
              <input className="input input-sm grow tnum" value={pw} onChange={(e) => setPw(e.target.value)} aria-invalid={tried && !!errors.pw} autoComplete="off" />
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setPw(tempPassword())} title="Make a new one">New</button>
            </span>
            {tried && errors.pw ? <span className="error-text">{errors.pw}</span> : <span className="muted" style={{ fontSize: 12 }}>They’ll be asked to choose their own after signing in.</span>}
          </label>
        )}
      </div>
      <div className="row wrap gap-8">
        <button type="submit" className="btn btn-navy btn-sm"><Icon name="check" size={15} />{adding ? 'Add person' : 'Save'}</button>
        <button type="button" className="btn btn-outline btn-sm" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

/* Sign-in details to pass on, shown once after adding someone or resetting a password. */
function ShareDetails({ info, onClose, onFlash }) {
  const url = `${window.location.origin}/admin/login`;
  const text = `Hello ${info.name.split(' ')[0]},\n\nYou now have access to the Y&S Legal admin.\n\nSign in: ${url}\nEmail: ${info.email}\nTemporary password: ${info.password}\n\nYou will be asked to choose your own password after signing in.`;
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); onFlash('Sign-in details copied'); } catch { onFlash('Could not copy — select the text instead'); }
  };
  return (
    <div className="share-box stack gap-10" role="status">
      <div className="row gap-10" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <span className="stack" style={{ gap: 2 }}><b>Send these sign-in details to {info.name}</b><span className="muted" style={{ fontSize: 13 }}>The password is shown only now. Share it privately, e.g. on WhatsApp.</span></span>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><Icon name="close" size={16} /></button>
      </div>
      <dl className="share-dl">
        <dt>Sign in at</dt><dd>{url}</dd>
        <dt>Email</dt><dd>{info.email}</dd>
        <dt>Temporary password</dt><dd className="tnum"><b>{info.password}</b></dd>
      </dl>
      <button type="button" className="btn btn-navy btn-sm" style={{ alignSelf: 'flex-start' }} onClick={copy}><Icon name="link" size={15} />Copy message</button>
    </div>
  );
}

function RoleEditor({ role, isMine, onSave, onCancel, roles }) {
  const [f, setF] = useState({ name: '', description: '', areas: [], leadScope: 'all', ...role });
  const [tried, setTried] = useState(false);
  const put = (patch) => setF((x) => ({ ...x, ...patch }));
  const toggle = (k, on) => put({ areas: on ? [...f.areas, k] : f.areas.filter((a) => a !== k) });
  const nameErr = !f.name.trim() ? 'Give the role a name.' : roles.some((r) => r.id !== role.id && r.name.trim().toLowerCase() === f.name.trim().toLowerCase()) ? 'Another role has this name.' : '';
  const submit = (e) => {
    e.preventDefault();
    setTried(true);
    if (nameErr) return;
    onSave({ ...f, name: f.name.trim(), description: f.description.trim(), areas: AREAS.map(([k]) => k).filter((k) => f.areas.includes(k)) });
  };
  return (
    <form className="stack gap-12 role-editor" onSubmit={submit} noValidate>
      <div className="grid-form-2">
        <label className="field"><span>Role name</span>
          <input className="input input-sm" value={f.name} onChange={(e) => put({ name: e.target.value })} aria-invalid={tried && !!nameErr} placeholder="e.g. Paralegal" autoFocus={!role.id} />
          {tried && nameErr && <span className="error-text">{nameErr}</span>}
        </label>
        <label className="field"><span>Description (optional)</span>
          <input className="input input-sm" value={f.description} onChange={(e) => put({ description: e.target.value })} placeholder="What this role is for" />
        </label>
      </div>
      <div className="setting-list role-areas">
        <div className="setting-row"><span className="stack grow" style={{ gap: 2 }}><b>Dashboard</b><span className="muted" style={{ fontSize: 13 }}>Everyone has it; it shows only the parts of their areas</span></span><Icon name="check" size={18} /></div>
        {AREAS.map(([k, label, text]) => {
          const locked = isMine && k === 'users' && f.areas.includes('users');
          return (
            <Toggle key={k} label={label} checked={f.areas.includes(k)} onChange={(on) => toggle(k, on)} disabled={locked}
              hint={locked ? 'This is your role, so you can’t remove your own access here.' : text}>
              {k === 'leads' && f.areas.includes('leads') && (
                <div className="seg seg-sm" role="group" aria-label="Which leads" style={{ marginTop: 8, alignSelf: 'flex-start' }}>
                  {[['all', 'All leads'], ['own', 'Only assigned to them']].map(([v, l]) => <button key={v} type="button" className={f.leadScope === v ? 'on' : ''} aria-pressed={f.leadScope === v} onClick={() => put({ leadScope: v })}>{l}</button>)}
                </div>
              )}
            </Toggle>
          );
        })}
      </div>
      <div className="row wrap gap-8">
        <button type="submit" className="btn btn-navy btn-sm"><Icon name="check" size={15} />{role.id ? 'Save role' : 'Add role'}</button>
        <button type="button" className="btn btn-outline btn-sm" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export default function Users() {
  const { users, roles, settings, saveUser, deleteUser, saveRole, deleteRole } = useData();
  const { user: me } = useAuth();
  const [flash, setFlash] = useFlash();
  const [tab, setTab] = useState('people');
  const [editing, setEditing] = useState(null); // person id, or 'new'
  const [editingRole, setEditingRole] = useState(null); // role id, or 'new'
  const [share, setShare] = useState(null);
  const [menu, setMenu] = useState(null);

  useEffect(() => {
    if (!menu) return undefined;
    const close = (e) => { if (!e.target.closest?.('.pub-menu')) setMenu(null); };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, [menu]);

  const counts = users.reduce((m, u) => ({ ...m, [u.roleId]: (m[u.roleId] || 0) + 1 }), {});
  const roleName = (id) => roles.find((r) => r.id === id)?.name || 'No role';
  const active = users.filter((u) => u.status !== 'Suspended').length;
  const myRoleId = users.find((u) => u.id === me?.id)?.roleId;
  const sorted = [...users].sort((a, b) => (a.roleId === OWNER_ROLE ? -1 : b.roleId === OWNER_ROLE ? 1 : a.name.localeCompare(b.name)));

  const addPerson = () => { setTab('people'); setEditing('new'); setShare(null); };
  const savePerson = (p, newPw) => {
    const adding = !p.id;
    saveUser(adding ? { ...p, status: 'Active', addedAt: new Date().toISOString(), lastLogin: null } : p);
    setEditing(null);
    if (newPw) setShare({ name: p.name, email: p.email, password: newPw });
    setFlash(adding ? `${p.name} added` : 'Saved');
  };
  const resetPassword = (u) => {
    setMenu(null);
    if (!window.confirm(`Make a new temporary password for ${u.name}? Their current password stops working.`)) return;
    const pw = tempPassword();
    saveUser({ id: u.id, pass: hashPassword(u.email, pw), mustChange: true });
    setShare({ name: u.name, email: u.email, password: pw });
  };
  const setStatus = (u, status) => {
    setMenu(null);
    if (status === 'Suspended' && !window.confirm(`Suspend ${u.name}? They are signed out and can’t sign in until you turn their access back on.`)) return;
    saveUser({ id: u.id, status });
    setFlash(status === 'Suspended' ? `${u.name} suspended` : `${u.name} can sign in again`);
  };
  const remove = (u) => {
    setMenu(null);
    if (!window.confirm(`Remove ${u.name}? They can no longer sign in. Their leads and blogs stay.`)) return;
    deleteUser(u.id);
    setFlash(`${u.name} removed`);
  };

  return (
    <>
      <AdminHeader title="Users & roles" subtitle="Who can sign in to this admin, and what each person can manage">
        {tab === 'people'
          ? <button type="button" className="btn btn-navy btn-sm" onClick={addPerson}><Icon name="plus" size={16} />Add person</button>
          : <button type="button" className="btn btn-navy btn-sm" onClick={() => setEditingRole('new')}><Icon name="plus" size={16} />New role</button>}
      </AdminHeader>

      <div className="row wrap gap-10 users-tools">
        <div className="seg" role="tablist" aria-label="Users and roles">
          <button type="button" role="tab" aria-selected={tab === 'people'} className={tab === 'people' ? 'on' : ''} onClick={() => setTab('people')}>People <span className="cnt">{users.length}</span></button>
          <button type="button" role="tab" aria-selected={tab === 'roles'} className={tab === 'roles' ? 'on' : ''} onClick={() => setTab('roles')}>Roles <span className="cnt">{roles.length}</span></button>
        </div>
        <span className="muted" style={{ fontSize: 13 }}>{active} active · {users.length - active} suspended</span>
      </div>

      {share && tab === 'people' && <ShareDetails info={share} onClose={() => setShare(null)} onFlash={setFlash} />}

      {tab === 'people' && (
        <section className="panel" style={{ overflow: 'visible' }}>
          {editing === 'new' && (
            <div className="person-new">
              <h2 style={{ fontSize: 17 }}>Add a person</h2>
              <PersonForm person={{}} roles={roles} lawyers={settings.lawyers || []} users={users} onSave={savePerson} onCancel={() => setEditing(null)} />
            </div>
          )}
          <ul className="people">
            {sorted.map((u) => {
              const isOwner = u.roleId === OWNER_ROLE;
              const isSelf = u.id === me?.id;
              const suspended = u.status === 'Suspended';
              return (
                <li key={u.id} className={`person${suspended ? ' suspended' : ''}${menu === u.id ? ' menu-open' : ''}`}>
                  <div className="person-row">
                    <span className="avatar">{initials(u.name)}</span>
                    <span className="stack grow person-main">
                      <span className="row wrap gap-8"><b>{u.name}</b>{isSelf && <span className="badge badge-tint">You</span>}{suspended && <span className="badge badge-grey">Suspended</span>}</span>
                      <span className="muted person-email">{u.email}</span>
                      <span className="person-meta">
                        <span className={`badge ${isOwner ? 'badge-blue' : 'badge-tint'}`}>{roleName(u.roleId)}</span>
                        <span className="muted">{u.lastLogin ? `Signed in ${timeAgo(u.lastLogin)}` : 'Not signed in yet'}</span>
                      </span>
                    </span>
                    <span className="person-acts">
                      <button type="button" className="btn btn-outline btn-sm" onClick={() => { setEditing(editing === u.id ? null : u.id); setShare(null); }} aria-expanded={editing === u.id}><Icon name="edit" size={14} /><span className="btn-label">Edit</span></button>
                      {!isOwner && !isSelf && (
                        <span className="pub-menu">
                          <button type="button" className="icon-btn" aria-label={`More for ${u.name}`} aria-expanded={menu === u.id} onClick={() => setMenu(menu === u.id ? null : u.id)}>⋯</button>
                          {menu === u.id && (
                            <span className="pub-menu-list" role="menu">
                              <button type="button" role="menuitem" onClick={() => resetPassword(u)}><Icon name="lock" size={15} />Reset password</button>
                              {suspended
                                ? <button type="button" role="menuitem" onClick={() => setStatus(u, 'Active')}><Icon name="check" size={15} />Turn access back on</button>
                                : <button type="button" role="menuitem" onClick={() => setStatus(u, 'Suspended')}><Icon name="clock" size={15} />Suspend</button>}
                              <button type="button" role="menuitem" className="danger" onClick={() => remove(u)}><Icon name="trash" size={15} />Remove</button>
                            </span>
                          )}
                        </span>
                      )}
                    </span>
                  </div>
                  {editing === u.id && (
                    <PersonForm person={u} roles={roles} lawyers={settings.lawyers || []} users={users} isSelf={isSelf}
                      onSave={savePerson} onCancel={() => setEditing(null)} />
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {tab === 'roles' && (
        <div className="stack gap-20">
          {editingRole === 'new' && (
            <section className="panel panel-pad stack gap-12">
              <h2 style={{ fontSize: 17 }}>New role</h2>
              <RoleEditor role={{ areas: ['blogs'] }} roles={roles} onSave={(r) => { saveRole(r); setEditingRole(null); setFlash(`Role “${r.name}” added`); }} onCancel={() => setEditingRole(null)} />
            </section>
          )}
          <div className="role-grid">
            {roles.map((r) => {
              const areas = roleAreas(r);
              const n = counts[r.id] || 0;
              return (
                <section key={r.id} className={`panel panel-pad stack gap-10 role-card${editingRole === r.id ? ' editing' : ''}`}>
                  <div className="row gap-10" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <span className="stack" style={{ gap: 2, minWidth: 0 }}>
                      <span className="row wrap gap-8"><h2 style={{ fontSize: 17 }}>{r.name}</h2>{r.locked && <span className="badge badge-grey"><Icon name="lock" size={12} /> Fixed</span>}</span>
                      <span className="muted" style={{ fontSize: 13 }}>{r.description || 'No description'}</span>
                    </span>
                    <span className="muted nowrap" style={{ fontSize: 13 }}>{n} {n === 1 ? 'person' : 'people'}</span>
                  </div>
                  {editingRole === r.id
                    ? <RoleEditor role={r} roles={roles} isMine={r.id === myRoleId} onSave={(x) => { saveRole(x); setEditingRole(null); setFlash('Role saved'); }} onCancel={() => setEditingRole(null)} />
                    : <>
                      <span className="area-chips">
                        {areas.length === 0 && <span className="muted" style={{ fontSize: 13 }}>Dashboard only</span>}
                        {areas.map((k) => <span key={k} className="area-chip"><Icon name={AREAS.find(([a]) => a === k)[3]} size={13} />{AREAS.find(([a]) => a === k)[1]}{k === 'leads' && r.leadScope === 'own' ? ' (assigned)' : ''}</span>)}
                      </span>
                      {!r.locked && (
                        <span className="row wrap gap-8" style={{ marginTop: 4 }}>
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditingRole(r.id)}><Icon name="edit" size={14} />Edit</button>
                          <button type="button" className="btn btn-outline btn-sm" onClick={() => { const id = saveRole({ ...r, id: undefined, locked: false, name: `${r.name} (copy)` }); setEditingRole(id); setFlash('Role copied'); }}>Duplicate</button>
                          <button type="button" className="icon-btn role-del" disabled={n > 0} aria-label={`Delete ${r.name}`} title={n ? 'Give its people another role first' : 'Delete role'}
                            onClick={() => { if (window.confirm(`Delete the role “${r.name}”?`)) { deleteRole(r.id); setFlash('Role deleted'); } }}><Icon name="trash" size={15} /></button>
                        </span>
                      )}
                    </>}
                </section>
              );
            })}
          </div>
          <AccessMatrix roles={roles} counts={counts} onEdit={(id) => {
            setEditingRole(id);
            setTimeout(() => document.querySelector('.role-card.editing')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
          }} />
        </div>
      )}

      <p className="muted" style={{ fontSize: 13, marginTop: 20, lineHeight: 1.6 }}>
        Accounts are saved in this browser, like the rest of this admin. For team members to sign in from their own computers and phones,
        accounts and data need to move to a server first.
      </p>
      {flash}
    </>
  );
}
