import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useData } from './DataContext';
import { accessFor, hashPassword, scopeLeads } from '../lib/access';

/*
 * Who is signed in to the admin, and what they may do.
 *
 * People and roles are managed in Admin → Users & roles and stored with the rest of the admin
 * data in this browser. Permissions are read live from the role, so a change applies at once.
 *
 * DEMO ONLY: sign-in is checked in the browser. Before going live with several people on
 * different devices, move accounts to a server and check permissions there on every request.
 */
export const DEMO_ACCOUNTS = [{ email: 'admin@yandslegal.com', password: 'admin123' }];

const KEY = 'yns-session';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const { users = [], roles = [], saveUser } = useData();
  const [session, setSession] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; }
  });

  // The account behind the session (older sessions only stored the email).
  const member = session && users.find((u) => (session.id ? u.id === session.id : u.email === session.email));
  const active = member && member.status !== 'Suspended' ? member : null;

  // Removed or suspended while signed in: sign out.
  useEffect(() => {
    if (session && !active) { sessionStorage.removeItem(KEY); setSession(null); }
  }, [session, active]);

  const login = useCallback(async (email, password) => {
    const e = email.trim().toLowerCase();
    const acc = users.find((u) => u.email.toLowerCase() === e);
    if (!acc || acc.pass !== hashPassword(e, password)) throw new Error('Wrong email or password.');
    if (acc.status === 'Suspended') throw new Error('This account is suspended. Ask the firm’s admin to turn it back on.');
    const s = { id: acc.id, email: acc.email };
    sessionStorage.setItem(KEY, JSON.stringify(s));
    setSession(s);
    saveUser({ id: acc.id, lastLogin: new Date().toISOString() });
    return acc;
  }, [users, saveUser]);

  const logout = useCallback(() => { sessionStorage.removeItem(KEY); setSession(null); }, []);

  const changePassword = useCallback((current, next) => {
    if (!active) throw new Error('Not signed in.');
    if (active.pass !== hashPassword(active.email, current)) throw new Error('Your current password is not right.');
    saveUser({ id: active.id, pass: hashPassword(active.email, next), mustChange: false });
  }, [active, saveUser]);

  const value = useMemo(() => {
    const access = accessFor(active, roles);
    const user = active ? { id: active.id, email: active.email, name: active.name, role: 'admin', roleName: access.role?.name || 'No role', mustChange: !!active.mustChange } : null;
    return {
      user, member: active, role: user ? 'admin' : 'public', login, logout, changePassword,
      can: access.can, leadScope: access.leadScope,
      scopeLeads: (leads) => scopeLeads(leads, active, access.leadScope),
    };
  }, [active, roles, login, logout, changePassword]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

export function RequireRole({ role, children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user || user.role !== role) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  return children;
}
