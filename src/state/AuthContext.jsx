import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

/*
 * Two roles:
 *   - public  : anyone visiting the website (no sign-in)
 *   - admin   : firm staff, signed in, can open /admin/*
 *
 * DEMO ONLY: credentials are checked in the browser. Before going live, replace `login`
 * with a call to a real auth backend (e.g. an API that returns a session cookie / JWT)
 * and check the role on the server for every admin request.
 */
export const DEMO_ACCOUNTS = [
  { email: 'admin@yandslegal.com', password: 'admin123', name: 'Admin', role: 'admin' },
];

const KEY = 'yns-session';
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; }
  });

  const login = useCallback(async (email, password) => {
    const acc = DEMO_ACCOUNTS.find((a) => a.email === email.trim().toLowerCase() && a.password === password);
    if (!acc) throw new Error('Wrong email or password.');
    const u = { email: acc.email, name: acc.name, role: acc.role };
    sessionStorage.setItem(KEY, JSON.stringify(u));
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(() => { sessionStorage.removeItem(KEY); setUser(null); }, []);

  const value = useMemo(() => ({ user, role: user?.role || 'public', login, logout }), [user, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

export function RequireRole({ role, children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user || user.role !== role) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  return children;
}
