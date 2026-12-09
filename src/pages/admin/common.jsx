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
