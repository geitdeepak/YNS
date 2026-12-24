import { useEffect, useState } from 'react';
import Icon from '../../components/Icon';

export const STATUS_TONE = {
  New: 'badge-blue', Contacted: 'badge-warn', 'Consultation booked': 'badge-tint', Converted: 'badge-ok', Closed: 'badge-grey',
  Published: 'badge-ok', Scheduled: 'badge-warn', Draft: 'badge-grey', Sent: 'badge-ok', Active: 'badge-ok', Unsubscribed: 'badge-grey',
};
export const LEAD_STATUSES = ['New', 'Contacted', 'Consultation booked', 'Converted', 'Closed'];

export const StatusBadge = ({ s }) => <span className={`badge ${STATUS_TONE[s] || 'badge-grey'}`}>{s}</span>;

export function Kpi({ label, value, hint, icon }) {
  return (
    <div className="panel kpi">
      <span className="kpi-head">{label}<span className="kpi-ic"><Icon name={icon} size={16} /></span></span>
      <b>{value}</b>
      <span className="muted" style={{ fontSize: 12 }}>{hint}</span>
    </div>
  );
}

export function useFlash() {
  const [msg, setMsg] = useState('');
  useEffect(() => {
    if (!msg) return undefined;
    const id = setTimeout(() => setMsg(''), 2600);
    return () => clearTimeout(id);
  }, [msg]);
  return [msg ? <div className="toast" role="status">{msg}</div> : null, setMsg];
}

/* Settings row with an on/off switch. */
export function Toggle({ checked, onChange, label, hint, children, disabled = false }) {
  return (
    <div className="setting-row">
      <span className="stack grow" style={{ gap: 2 }}>
        <b>{label}</b>
        {hint && <span className="muted" style={{ fontSize: 13, lineHeight: 1.5 }}>{hint}</span>}
        {children}
      </span>
      <button type="button" role="switch" aria-checked={checked} aria-label={label} className="switch" disabled={disabled} onClick={() => onChange(!checked)} />
    </div>
  );
}

/* Sticky "unsaved changes" bar, plus a browser warning when leaving with unsaved edits. */
export function SaveBar({ dirty, onSave, onDiscard }) {
  useEffect(() => {
    if (!dirty) return undefined;
    const h = (e) => { e.preventDefault(); e.returnValue = ''; };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);
  if (!dirty) return null;
  return (
    <div className="save-bar" role="status">
      <span>You have unsaved changes</span>
      <span className="row gap-8">
        <button type="button" className="btn btn-outline btn-sm" onClick={onDiscard}>Discard</button>
        <button type="button" className="btn btn-navy btn-sm" onClick={onSave}>Save changes</button>
      </span>
    </div>
  );
}
