import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { SEED } from '../data/seed';
import { uid } from '../lib/utils';

/*
 * Front-end data store. Everything is kept in localStorage so the public site and the
 * admin dashboard share state in this browser. Replace these functions with API calls
 * when a backend is connected — the components only use the actions exposed here.
 */
// Bump the version when seed content changes so browsers pick up the new data.
const KEY = 'yns-data-v3';
const DataContext = createContext(null);

function load() {
  localStorage.removeItem('yns-data-v2'); // superseded demo data
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...SEED, ...parsed, settings: { ...SEED.settings, ...parsed.settings } };
    }
  } catch { /* fall through to seed */ }
  return structuredClone(SEED);
}

export function DataProvider({ children }) {
  const [data, setData] = useState(load);

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(data)); }, [data]);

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
    setData({ ...SEED, ...obj, settings: { ...SEED.settings, ...obj.settings } });
    return true;
  }, []);

  const value = useMemo(() => ({
    ...data, addLead, updateLead, deleteLead, savePublication, deletePublication, subscribe, importSubscribers, setSubscriberStatus, updateSettings, resetDemo, restoreData,
  }), [data, addLead, updateLead, deleteLead, savePublication, deletePublication, subscribe, importSubscribers, setSubscriberStatus, updateSettings, resetDemo, restoreData]);

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export const useData = () => useContext(DataContext);
