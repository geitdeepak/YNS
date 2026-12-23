import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Icon from '../../components/Icon';
import { AdminHeader } from './AdminLayout';
import { StatusBadge, useFlash } from './common';
import { useData } from '../../state/DataContext';
import { PUB_TYPES } from '../../data/content';
import { formatDate } from '../../lib/utils';

export default function PublicationsAdmin() {
  const { publications, deletePublication } = useData();
  const navigate = useNavigate();
  const [type, setType] = useState('All');
  const [status, setStatus] = useState('All');
  const [q, setQ] = useState('');
  const [flash, setFlash] = useFlash();

  const rows = useMemo(() => publications
    .filter((p) => type === 'All' || p.type === type)
    .filter((p) => status === 'All' || p.status === status)
    .filter((p) => !q.trim() || p.title.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => (b.updatedAt || b.date || '').localeCompare(a.updatedAt || a.date || '')), [publications, type, status, q]);

  return (
    <>
      <AdminHeader title="Publications" subtitle="Articles, newsletters, news items and IP alerts">
        <Link to="/admin/publications/new" className="btn btn-navy btn-sm"><Icon name="plus" size={16} />New publication</Link>
      </AdminHeader>
      <section className="panel" style={{ overflow: 'hidden' }}>
        <div className="row wrap gap-8 filter-bar" style={{ padding: 16, borderBottom: '1px solid var(--line)' }}>
          <div className="row wrap gap-8 chips">
            {['All', ...PUB_TYPES].map((t) => (
              <button key={t} type="button" className={`chip chip-sm${type === t ? ' active' : ''}`} style={{ color: type === t ? '#fff' : 'var(--ink)' }} onClick={() => setType(t)}>{t}</button>
            ))}
          </div>
          <select className="input input-sm" style={{ width: 'auto', borderRadius: 999 }} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
            {['All', 'Published', 'Scheduled', 'Draft'].map((s) => <option key={s}>{s}</option>)}
          </select>
          <label className="search-pill" style={{ marginLeft: 'auto', flex: '1 1 200px', maxWidth: 300 }}>
            <Icon name="search" size={16} /><span className="sr">Search</span>
            <input placeholder="Search titles" value={q} onChange={(e) => setQ(e.target.value)} style={{ fontSize: 14, padding: '10px 0' }} />
          </label>
        </div>
        <div className="table-wrap">
          <table className="table rtable" style={{ minWidth: 720 }}>
            <thead><tr><th>Title</th><th>Type</th><th>Author</th><th>Date</th><th>Status</th><th><span className="sr">Actions</span></th></tr></thead>
            <tbody>
              {rows.length === 0 && <tr><td colSpan={6} className="muted" style={{ padding: 24 }}>Nothing here yet.</td></tr>}
              {rows.map((p) => (
                <tr key={p.id} className="clickable" onClick={() => navigate(`/admin/publications/${p.id}`)}>
                  <td className="c-main"><b>{p.title || '(Untitled)'}</b>{p.email && <span className="badge badge-tint" style={{ marginLeft: 8 }}>Email</span>}</td>
                  <td className="c-meta">{p.type}</td>
                  <td className="muted c-meta" style={{ maxWidth: 220 }}>{p.author}</td>
                  <td className="muted nowrap c-meta">{formatDate(p.date)}</td>
                  <td className="c-end"><StatusBadge s={p.status} /></td>
                  <td className="c-act" style={{ whiteSpace: 'nowrap', textAlign: 'right' }} onClick={(e) => e.stopPropagation()}>
                    <Link to={`/admin/publications/${p.id}`} className="icon-btn" style={{ width: 36, height: 36, flexBasis: 36, display: 'inline-flex' }} aria-label={`Edit ${p.title}`}><Icon name="edit" size={16} /></Link>{' '}
                    <button type="button" className="icon-btn" style={{ width: 36, height: 36, flexBasis: 36, color: 'var(--danger)' }} aria-label={`Delete ${p.title}`}
                      onClick={() => { if (window.confirm(`Delete “${p.title}”?`)) { deletePublication(p.id); setFlash('Publication deleted'); } }}><Icon name="trash" size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      {flash}
    </>
  );
}
