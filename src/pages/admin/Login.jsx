import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { DEMO_ACCOUNTS, useAuth } from '../../state/AuthContext';

export default function Login() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  if (user?.role === 'admin') return <Navigate to="/admin" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr('');
    try {
      const acc = await login(email, password);
      // Anyone on a temporary password goes straight to choosing their own.
      navigate(acc.mustChange ? '/admin/account' : location.state?.from || '/admin', { replace: true });
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-wrap dots">
      <form className="login-card" onSubmit={submit}>
        <div className="row gap-10">
          <span className="brand-mark" style={{ background: 'var(--navy)', color: '#fff' }}>Y&amp;S</span>
          <span className="stack"><b className="display" style={{ fontSize: 19 }}>Y&amp;S Legal</b><span className="muted" style={{ fontSize: 13 }}>Admin sign in</span></span>
        </div>
        <h1 style={{ fontSize: 26 }}>Welcome back</h1>
        <label className="field"><span>Email</span><input className="input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
        <label className="field"><span>Password</span><input className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
        {err && <p className="error-text" role="alert">{err}</p>}
        <button type="submit" className="btn btn-navy" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <p className="note">
          Owner account: <b>{DEMO_ACCOUNTS[0].email}</b> / <b>{DEMO_ACCOUNTS[0].password}</b> (change it under My account).
          Team members sign in with the details the admin sends them.
        </p>
        <Link to="/" style={{ fontSize: 14, textAlign: 'center' }}>← Back to website</Link>
      </form>
    </div>
  );
}
