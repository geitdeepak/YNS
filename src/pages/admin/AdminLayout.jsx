import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import Icon from '../../components/Icon';
import Logo from '../../components/Logo';
import { useAuth } from '../../state/AuthContext';
import { useData } from '../../state/DataContext';
import { initials } from '../../lib/utils';

// [path, icon, label, exact match, area needed]
const NAV = [
  ['/admin', 'dashboard', 'Dashboard', true],
  ['/admin/leads', 'list', 'Leads', false, 'leads'],
  ['/admin/visitors', 'globe', 'Visitors', false, 'visitors'],
  ['/admin/blogs', 'doc', 'Blogs', false, 'blogs'],
  ['/admin/newsletter', 'mail', 'Newsletter', false, 'newsletter'],
  ['/admin/careers', 'briefcase', 'Careers', false, 'careers'],
  ['/admin/chatbot', 'chat', 'Chatbot & WhatsApp', false, 'chatbot'],
  ['/admin/users', 'users', 'Users & roles', false, 'users'],
  ['/admin/settings', 'settings', 'Settings', false, 'settings'],
];

/* Shows the page only if the signed-in person's role includes this area. */
export function Gate({ area, children }) {
  const { can, user } = useAuth();
  if (can(area)) return children;
  return (
    <>
      <AdminHeader title="No access" />
      <div className="panel panel-pad stack gap-12 no-access">
        <span className="kpi-ic" style={{ width: 44, height: 44 }}><Icon name="lock" size={20} /></span>
        <h2 style={{ fontSize: 18 }}>Your role doesn’t include this page</h2>
        <p className="muted" style={{ fontSize: 14 }}>You are signed in as <b>{user?.name}</b> ({user?.roleName}). Ask the firm’s admin to add this area to your role in Users &amp; roles.</p>
        <Link to="/admin" className="btn btn-outline btn-sm" style={{ alignSelf: 'flex-start' }}><Icon name="back" size={15} />Back to dashboard</Link>
      </div>
    </>
  );
}

function AdminBrand() {
  return (
    <div className="admin-brand">
      <Logo sub={false} />
      <span>Admin</span>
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
        <Link to="/admin/account" className="avatar" aria-label={`My account — signed in as ${user?.name}`} title={`${user?.name} · ${user?.roleName}`} style={{ textDecoration: 'none' }}>{initials(user?.name)}</Link>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const { logout, user, can, scopeLeads } = useAuth();
  const { leads: allLeads, applications } = useData();
  const leads = scopeLeads(allLeads);
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const newCount = leads.filter((l) => l.st === 'New').length;
  const newApps = can('careers') ? applications.filter((a) => a.status === 'New').length : 0;

  useEffect(() => setOpen(false), [pathname]);
  // Each admin page opens at the top, not at the previous page's scroll position.
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => { document.title = 'Y&S Legal — Admin'; }, []);

  return (
    <div className="admin">
      <div className="admin-mobile-bar dots">
        <button type="button" className="icon-btn on-dark" aria-label="Open admin menu" onClick={() => setOpen(true)}><Icon name="menu" size={20} /></button>
        <span className="admin-bar-brand"><Logo sub={false} /><span>Admin</span></span>
        <Link to="/admin/account" className="avatar" aria-label="My account" style={{ background: '#fff', color: 'var(--navy)', width: 38, height: 38, flexBasis: 38, textDecoration: 'none' }}>{initials(user?.name)}</Link>
      </div>
      {open && <div className="drawer-backdrop" onClick={() => setOpen(false)} />}
      <aside className={`admin-side dots${open ? ' open' : ''}`} aria-label="Admin">
        <AdminBrand />
        <nav aria-label="Admin">
          {NAV.filter(([, , , , area]) => !area || can(area)).map(([to, icon, label, end]) => (
            <NavLink key={to} to={to} end={end}>
              <Icon name={icon} />{label}
              {label === 'Leads' && newCount > 0 && <span className="badge" style={{ marginLeft: 'auto', background: 'var(--sky)', color: 'var(--ink)', padding: '2px 8px' }}>{newCount}</span>}
              {label === 'Careers' && newApps > 0 && <span className="badge" style={{ marginLeft: 'auto', background: 'var(--sky)', color: 'var(--ink)', padding: '2px 8px' }}>{newApps}</span>}
            </NavLink>
          ))}
        </nav>
        <div className="stack gap-6" style={{ marginTop: 'auto' }}>
          <NavLink to="/admin/account" className="side-me">
            <span className="avatar avatar-sm" style={{ background: '#fff', color: 'var(--navy)' }}>{initials(user?.name)}</span>
            <span className="stack" style={{ minWidth: 0, lineHeight: 1.25 }}><b>{user?.name}</b><span>{user?.roleName}</span></span>
          </NavLink>
          <Link to="/" target="_blank" className="row gap-10" style={{ color: 'rgba(255,255,255,.78)', textDecoration: 'none', padding: '10px 14px', fontSize: 14 }}><Icon name="external" />View website</Link>
          <button type="button" className="row gap-10" onClick={() => { logout(); navigate('/admin/login'); }}
            style={{ background: 'none', border: 0, color: 'rgba(255,255,255,.78)', padding: '10px 14px', fontSize: 14 }}><Icon name="logout" />Sign out</button>
        </div>
      </aside>
      <main className="admin-main">
        {user?.mustChange && pathname !== '/admin/account' && (
          <div className="note row wrap gap-10" style={{ background: 'var(--warn-bg)', color: 'var(--warn)', marginBottom: 16 }}>
            <Icon name="lock" size={18} /><span className="grow">You are using a temporary password. Please choose your own.</span>
            <Link to="/admin/account" style={{ fontWeight: 600 }}>Change password →</Link>
          </div>
        )}
        <Outlet />
      </main>
    </div>
  );
}
