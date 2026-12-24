import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { SEED } from '../data/seed';
import { uid } from '../lib/utils';
import { DEFAULT_ROLES, OWNER_ROLE } from '../lib/access';

/*
 * Front-end data store. Everything is kept in localStorage so the public site and the
 * admin dashboard share state in this browser. Replace these functions with API calls
 * when a backend is connected — the components only use the actions exposed here.
 */
// Bump the version when seed content changes so browsers pick up the new data.
const KEY = 'yns-data-v3';
const DataContext = createContext(null);

// Older saved data has no people or roles; the Owner role always comes from the code.
function normalize(obj) {
  const roles = Array.isArray(obj.roles) && obj.roles.length ? obj.roles : SEED.roles;
  const users = Array.isArray(obj.users) && obj.users.length ? obj.users : SEED.users;
  let otherRoles = roles.filter((r) => r.id !== OWNER_ROLE);
  // Careers arrived after roles: give it to Administrators once (they can remove it later).
  if (!obj.careersReady) otherRoles = otherRoles.map((r) => (r.id === 'administrator' && !r.areas.includes('careers') ? { ...r, areas: [...r.areas, 'careers'] } : r));
  return {
    ...SEED, ...obj, users, roles: [DEFAULT_ROLES[0], ...otherRoles], careersReady: true,
    jobs: Array.isArray(obj.jobs) ? obj.jobs : SEED.jobs,
    applications: Array.isArray(obj.applications) ? obj.applications : SEED.applications,
    settings: { ...SEED.settings, ...obj.settings },
  };
}

function load() {
  localStorage.removeItem('yns-data-v2'); // superseded demo data
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      return normalize(JSON.parse(raw));
    }
  } catch { /* fall through to seed */ }
  return structuredClone(SEED);
}

export function DataProvider({ children }) {
  const [data, setData] = useState(load);

  useEffect(() => {
    // Storage can fill up (e.g. many uploaded CVs); keep the app running instead of crashing.
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { console.warn('Could not save admin data', e); }
  }, [data]);

  // Keep several open tabs (e.g. public site + admin) in sync.
  useEffect(() => {
    const onStorage = (e) => { if (e.key === KEY && e.newValue) setData(JSON.parse(e.newValue)); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const addLead = useCallback((lead) => {
    const full = { id: uid('lead'), at: new Date().toISOString(), st: 'New', assignee: '', note: '', e: '', p: '', s: 'Something else', m: '', ...lead };
    setData((d) => ({ ...d, leads: [full, ...d.leads] }));
    return full;
  }, []);

  const updateLead = useCallback((id, patch) => {
    setData((d) => ({ ...d, leads: d.leads.map((l) => (l.id === id ? { ...l, ...patch } : l)) }));
  }, []);

  const deleteLead = useCallback((id) => setData((d) => ({ ...d, leads: d.leads.filter((l) => l.id !== id) })), []);

  const savePublication = useCallback((pub) => {
    const id = pub.id || uid('pub');
    setData((d) => {
      const exists = d.publications.some((p) => p.id === id);
      const next = { ...pub, id, updatedAt: new Date().toISOString() };
      return { ...d, publications: exists ? d.publications.map((p) => (p.id === id ? next : p)) : [next, ...d.publications] };
    });
    return id;
  }, []);

  const deletePublication = useCallback((id) => setData((d) => ({ ...d, publications: d.publications.filter((p) => p.id !== id) })), []);

  // Returns 'added' | 'exists' | 'resubscribed'
  const subscribers = data.subscribers;

  const subscribe = useCallback((email, from = 'Website footer') => {
    const e = email.trim().toLowerCase();
    const found = subscribers.find((s) => s.email === e);
    if (found?.status === 'Active') return 'exists';
    setData((d) => ({
      ...d,
      subscribers: found
        ? d.subscribers.map((s) => (s.email === e ? { ...s, status: 'Active' } : s))
        : [{ email: e, from, at: new Date().toISOString(), status: 'Active' }, ...d.subscribers],
    }));
    return found ? 'resubscribed' : 'added';
  }, [subscribers]);

  const importSubscribers = useCallback((emails) => {
    const have = new Set(subscribers.map((s) => s.email));
    const fresh = [...new Set(emails.map((e) => e.trim().toLowerCase()))].filter((e) => e && !have.has(e));
    const at = new Date().toISOString();
    setData((d) => ({ ...d, subscribers: [...fresh.map((email) => ({ email, from: 'Imported', at, status: 'Active' })), ...d.subscribers] }));
    return fresh.length;
  }, [subscribers]);

  const setSubscriberStatus = useCallback((email, status) => {
    setData((d) => ({ ...d, subscribers: d.subscribers.map((s) => (s.email === email ? { ...s, status } : s)) }));
  }, []);

  const updateSettings = useCallback((patch) => setData((d) => ({ ...d, settings: { ...d.settings, ...patch } })), []);

  const resetDemo = useCallback(() => setData(structuredClone(SEED)), []);

  // Restore a backup made with "Download backup". Returns false if the file isn't one.
  const restoreData = useCallback((obj) => {
    if (!obj || typeof obj !== 'object' || !Array.isArray(obj.leads) || !Array.isArray(obj.publications) || !Array.isArray(obj.subscribers) || typeof obj.settings !== 'object') return false;
    setData(normalize(obj));
    return true;
  }, []);

  // People who can sign in to the admin, and their roles.
  const saveUser = useCallback((user) => {
    const id = user.id || uid('user');
    setData((d) => {
      const exists = d.users.some((u) => u.id === id);
      const next = { ...user, id };
      return { ...d, users: exists ? d.users.map((u) => (u.id === id ? { ...u, ...next } : u)) : [...d.users, next] };
    });
    return id;
  }, []);
  const deleteUser = useCallback((id) => setData((d) => ({ ...d, users: d.users.filter((u) => u.id !== id || u.roleId === OWNER_ROLE) })), []);
  const saveRole = useCallback((role) => {
    if (role.id === OWNER_ROLE) return role.id;
    const id = role.id || uid('role');
    setData((d) => {
      const exists = d.roles.some((r) => r.id === id);
      const next = { ...role, id };
      return { ...d, roles: exists ? d.roles.map((r) => (r.id === id ? next : r)) : [...d.roles, next] };
    });
    return id;
  }, []);
  // Only roles nobody has can be deleted.
  const deleteRole = useCallback((id) => setData((d) => (id === OWNER_ROLE || d.users.some((u) => u.roleId === id) ? d : { ...d, roles: d.roles.filter((r) => r.id !== id) })), []);

  // Careers: jobs on the website and applications for them.
  const saveJob = useCallback((job) => {
    const id = job.id || uid('job');
    setData((d) => {
      const exists = d.jobs.some((j) => j.id === id);
      const next = { ...job, id, updatedAt: new Date().toISOString(), createdAt: job.createdAt || new Date().toISOString() };
      return { ...d, jobs: exists ? d.jobs.map((j) => (j.id === id ? next : j)) : [next, ...d.jobs] };
    });
    return id;
  }, []);
  const deleteJob = useCallback((id) => setData((d) => ({ ...d, jobs: d.jobs.filter((j) => j.id !== id) })), []);
  const addApplication = useCallback((app) => {
    const full = { id: uid('app'), at: new Date().toISOString(), status: 'New', notes: '', history: [], ...app };
    setData((d) => ({ ...d, applications: [full, ...d.applications] }));
    return full;
  }, []);
  const updateApplication = useCallback((id, patch) => {
    setData((d) => ({ ...d, applications: d.applications.map((a) => (a.id === id ? { ...a, ...patch } : a)) }));
  }, []);
  const deleteApplication = useCallback((id) => setData((d) => ({ ...d, applications: d.applications.filter((a) => a.id !== id) })), []);

  const value = useMemo(() => ({
    ...data, addLead, updateLead, deleteLead, savePublication, deletePublication, subscribe, importSubscribers, setSubscriberStatus, updateSettings, resetDemo, restoreData, saveUser, deleteUser, saveRole, deleteRole,
    saveJob, deleteJob, addApplication, updateApplication, deleteApplication,
  }), [saveJob, deleteJob, addApplication, updateApplication, deleteApplication, saveUser, deleteUser, saveRole, deleteRole, data, addLead, updateLead, deleteLead, savePublication, deletePublication, subscribe, importSubscribers, setSubscriberStatus, updateSettings, resetDemo, restoreData]);

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export const useData = () => useContext(DataContext);
