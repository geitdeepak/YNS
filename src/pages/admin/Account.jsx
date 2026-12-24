import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../../components/Icon';
import { AdminHeader } from './AdminLayout';
import { useFlash } from './common';
import { useData } from '../../state/DataContext';
import { useAuth } from '../../state/AuthContext';
import { AREAS, passwordProblem } from '../../lib/access';
import { initials } from '../../lib/utils';

/* My account: anyone signed in can change their own name and password. */
export default function Account() {
  const { saveUser } = useData();
  const { user, member, can, leadScope, changePassword, logout } = useAuth();
  const navigate = useNavigate();
  const [flash, setFlash] = useFlash();
  const [name, setName] = useState(member?.name || '');
  const [pw, setPw] = useState({ current: '', next: '', again: '' });
  const [err, setErr] = useState('');
  const mine = AREAS.filter(([k]) => can(k));

  const saveName = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    saveUser({ id: member.id, name: name.trim() });
    setFlash('Name saved');
  };
  const savePw = (e) => {
    e.preventDefault();
    setErr('');
    const problem = passwordProblem(pw.next);
    if (problem) { setErr(problem); return; }
    if (pw.next !== pw.again) { setErr('The two new passwords don’t match.'); return; }
    if (pw.next === pw.current) { setErr('Choose a password different from the current one.'); return; }
    try {
      changePassword(pw.current, pw.next);
      setPw({ current: '', next: '', again: '' });
      setFlash('Password changed');
    } catch (ex) { setErr(ex.message); }
  };

  return (
    <>
      <AdminHeader title="My account" subtitle="Your name, password and what your role lets you manage" />
      {user?.mustChange && (
        <div className="note row gap-10" style={{ background: 'var(--warn-bg)', color: 'var(--warn)', marginBottom: 16 }}>
          <Icon name="lock" size={18} /><span>You signed in with a temporary password. Choose your own below.</span>
        </div>
      )}
      <div className="account-grid">
        <div className="stack gap-20" style={{ minWidth: 0 }}>
          <section className="panel panel-pad stack gap-12">
            <div className="row gap-12">
              <span className="avatar" style={{ width: 52, height: 52, flexBasis: 52, fontSize: 18 }}>{initials(member?.name)}</span>
              <span className="stack" style={{ gap: 2, minWidth: 0 }}><b style={{ fontSize: 17 }}>{member?.name}</b><span className="muted" style={{ fontSize: 14, overflowWrap: 'anywhere' }}>{member?.email}</span></span>
            </div>
            <form className="row wrap gap-8" style={{ alignItems: 'flex-end' }} onSubmit={saveName}>
              <label className="field grow" style={{ minWidth: 200 }}><span>Your name</span><input className="input input-sm" value={name} onChange={(e) => setName(e.target.value)} /></label>
              <button type="submit" className="btn btn-outline btn-sm" disabled={!name.trim() || name.trim() === member?.name}>Save name</button>
            </form>
          </section>

          <section className="panel panel-pad stack gap-12">
            <h2 style={{ fontSize: 17 }}>Change password</h2>
            <form className="stack gap-12" onSubmit={savePw} noValidate>
              <label className="field"><span>Current password</span><input className="input input-sm" type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} /></label>
              <div className="grid-form-2">
                <label className="field"><span>New password</span><input className="input input-sm" type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /><span className="muted" style={{ fontSize: 12 }}>At least 8 characters</span></label>
                <label className="field"><span>New password again</span><input className="input input-sm" type="password" autoComplete="new-password" value={pw.again} onChange={(e) => setPw({ ...pw, again: e.target.value })} /></label>
              </div>
              {err && <p className="error-text" role="alert">{err}</p>}
              <button type="submit" className="btn btn-navy btn-sm" style={{ alignSelf: 'flex-start' }} disabled={!pw.current || !pw.next || !pw.again}><Icon name="lock" size={15} />Change password</button>
            </form>
          </section>
        </div>

        <section className="panel panel-pad stack gap-12">
          <span className="stack" style={{ gap: 2 }}><span className="muted" style={{ fontSize: 13 }}>Your role</span><b style={{ fontSize: 17 }}>{user?.roleName}</b></span>
          <span className="muted" style={{ fontSize: 13 }}>You can manage:</span>
          <ul className="my-areas">
            <li><Icon name="check" size={15} />Dashboard</li>
            {mine.map(([k, label]) => <li key={k}><Icon name="check" size={15} />{label}{k === 'leads' && leadScope === 'own' ? ' — only leads assigned to you' : ''}</li>)}
          </ul>
          {!can('users') && <span className="muted" style={{ fontSize: 13 }}>Need more access? Ask the firm’s admin.</span>}
          <button type="button" className="btn btn-outline btn-sm" style={{ alignSelf: 'flex-start' }} onClick={() => { logout(); navigate('/admin/login'); }}><Icon name="logout" size={15} />Sign out</button>
        </section>
      </div>
      {flash}
    </>
  );
}
