import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import Icon from '../../components/Icon';
import { useAuth } from '../../state/AuthContext';
import { useData } from '../../state/DataContext';
import { initials } from '../../lib/utils';

const NAV = [
  ['/admin', 'dashboard', 'Dashboard', true],
  ['/admin/leads', 'list', 'Leads'],
  ['/admin/visitors', 'globe', 'Visitors'],
  ['/admin/publications', 'doc', 'Publications'],
  ['/admin/newsletter', 'mail', 'Newsletter'],
  ['/admin/chatbot', 'chat', 'Chatbot & WhatsApp'],
  ['/admin/settings', 'settings', 'Settings'],
];

function AdminBrand() {
  return (
    <div className="row gap-10" style={{ padding: '4px 8px 22px' }}>
      <span className="brand-mark" style={{ width: 38, height: 38, fontSize: 13 }}>Y&amp;S</span>
      <span className="stack" style={{ lineHeight: 1.2 }}><b className="display">Y&amp;S Legal</b><span style={{ fontSize: 12, opacity: 0.7 }}>Admin</span></span>
    </div>
  );
}

export function AdminHeader({ title, subtitle, children }) {
  const { user } = useAuth();
  return (
    <div className="admin-top">
      <div className="stack gap-6">
        <h1>{title}</h1>
        {subtitle && <p className="muted" style={{ fontSize: 14 }}>{subtitle}</p>}
      </div>
      <div className="row wrap gap-10">
        {children}
        <span className="avatar" aria-label={`Signed in as ${user?.name}`} title={user?.email}>{initials(user?.name)}</span>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const { logout, user } = useAuth();
  const { settings, leads } = useData();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const newCount = leads.filter((l) => l.st === 'New').length;

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => { document.title = 'Y&S Legal — Admin'; }, []);

  return (
    <div className="admin">
      <div className="admin-mobile-bar dots">
        <button type="button" className="icon-btn on-dark" aria-label="Open admin menu" onClick={() => setOpen(true)}><Icon name="menu" size={20} /></button>
        <b className="display">Y&amp;S Legal · Admin</b>
        <span className="avatar" style={{ background: '#fff', color: 'var(--navy)', width: 38, height: 38, flexBasis: 38 }}>{initials(user?.name)}</span>
      </div>
      {open && <div className="drawer-backdrop" onClick={() => setOpen(false)} />}
      <aside className={`admin-side dots${open ? ' open' : ''}`} aria-label="Admin">
        <AdminBrand />
        <nav aria-label="Admin">
          {NAV.map(([to, icon, label, end]) => (
            <NavLink key={to} to={to} end={end}>
              <Icon name={icon} />{label}
              {label === 'Leads' && newCount > 0 && <span className="badge" style={{ marginLeft: 'auto', background: 'var(--sky)', color: 'var(--ink)', padding: '2px 8px' }}>{newCount}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="stack gap-6" style={{ marginTop: 'auto' }}>
          <Link to="/" target="_blank" className="row gap-10" style={{ color: 'rgba(255,255,255,.78)', textDecoration: 'none', padding: '10px 14px', fontSize: 14 }}><Icon name="external" />View website</Link>
          <button type="button" className="row gap-10" onClick={() => { logout(); navigate('/admin/login'); }}
            style={{ background: 'none', border: 0, color: 'rgba(255,255,255,.78)', padding: '10px 14px', fontSize: 14 }}><Icon name="logout" />Sign out</button>
          <div style={{ background: 'rgba(255,255,255,.08)', borderRadius: 16, padding: 14, fontSize: 13, lineHeight: 1.5 }}>
            <b style={{ display: 'block' }}>Leads go to</b>
            {[settings.alertEmail && 'Email', settings.alertWhatsapp && 'WhatsApp'].filter(Boolean).join(' + ') || 'Dashboard only'} alert to {settings.leadAlertTo}
          </div>
        </div>
      </aside>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
