import { NavLink, Link } from 'react-router-dom';

export interface SidebarItem {
  to: string;
  label: string;
  icon: string;
  end?: boolean;
}

export const STUDENT_NAV_ITEMS: SidebarItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: 'bi-grid-1x2', end: true },
  { to: '/explore', label: 'Explore Opportunities', icon: 'bi-compass' },
  { to: '/matching', label: 'AI Matching Results', icon: 'bi-bar-chart-steps' },
  { to: '/eligibility', label: 'Eligibility Checker', icon: 'bi-check2-square' },
  { to: '/applications', label: 'Applications', icon: 'bi-kanban' },
  { to: '/deadlines', label: 'Deadlines', icon: 'bi-calendar-event' },
  { to: '/documents', label: 'Documents', icon: 'bi-folder-check' },
  { to: '/skill-gaps', label: 'Skill Gap Analysis', icon: 'bi-bullseye' },
  { to: '/roadmap', label: '30-Day Roadmap', icon: 'bi-map' },
  { to: '/mentors', label: 'Mentor Connect', icon: 'bi-people' },
  { to: '/ai-chatbot', label: 'AI Chatbot', icon: 'bi-chat-dots' },
  { to: '/notifications', label: 'Notifications', icon: 'bi-bell' },
  { to: '/saved', label: 'Saved', icon: 'bi-bookmark' },
  { to: '/profile', label: 'Profile', icon: 'bi-person' },
];

export const EMPLOYER_NAV_ITEMS: SidebarItem[] = [
  { to: '/employer', label: 'Employer Dashboard', icon: 'bi-building', end: true },
  { to: '/employer/opportunities', label: 'Post & Manage Jobs', icon: 'bi-briefcase' },
  { to: '/employer/applications', label: 'Applications & Messages', icon: 'bi-chat-left-text' },
  { to: '/employer/profile', label: 'Company Profile', icon: 'bi-person-badge' },
];

export const ADMIN_NAV_ITEMS: SidebarItem[] = [
  { to: '/admin', label: 'Admin Dashboard', icon: 'bi-speedometer2', end: true },
  { to: '/admin/opportunities', label: 'Opportunity Management', icon: 'bi-compass' },
  { to: '/admin/verification', label: 'Verification Queue', icon: 'bi-patch-check' },
  { to: '/admin/students', label: 'Manage Users', icon: 'bi-people' },
  { to: '/admin/applications', label: 'All Applications', icon: 'bi-kanban' },
  { to: '/admin/messages', label: 'Messages Monitor', icon: 'bi-chat-square-text' },
  { to: '/admin/notifications', label: 'Broadcast Alerts', icon: 'bi-megaphone' },
  { to: '/admin/audit', label: 'Audit Log', icon: 'bi-journal-text' },
  { to: '/admin/analytics', label: 'Admin Analytics', icon: 'bi-graph-up' },
  { to: '/admin/reports', label: 'Reported Listings', icon: 'bi-flag' },
];

export function Sidebar({
  mode = 'student',
  mobileOpen,
  onClose,
}: {
  mode?: 'student' | 'employer' | 'admin';
  mobileOpen: boolean;
  onClose: () => void;
}) {
  const items =
    mode === 'admin'
      ? ADMIN_NAV_ITEMS
      : mode === 'employer'
        ? EMPLOYER_NAV_ITEMS
        : STUDENT_NAV_ITEMS;

  return (
    <aside
      className={`op-sidebar d-flex flex-column flex-shrink-0 ${
        mobileOpen ? 'position-fixed top-0 start-0 h-100' : 'd-none d-lg-flex'
      }`}
      style={{ zIndex: 1045 }}
    >
      <div
        className="d-flex align-items-center justify-content-between px-3"
        style={{ height: '64px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}
      >
        <Link to="/" className="d-flex align-items-center gap-2 text-decoration-none">
          <span
            className="d-inline-flex align-items-center justify-content-center rounded-3"
            style={{ width: '32px', height: '32px', backgroundColor: '#1D4ED8', color: '#FFFFFF' }}
          >
            <i className="bi bi-compass" />
          </span>
          <div>
            <div className="fw-bold text-white lh-1">OPPORTIA</div>
            <div style={{ fontSize: '10px', color: '#EAB308' }}>
              {mode === 'admin'
                ? 'ADMIN CONSOLE'
                : mode === 'employer'
                  ? 'EMPLOYER PORTAL'
                  : 'STUDENT PORTAL'}
            </div>
          </div>
        </Link>
        <button
          type="button"
          onClick={onClose}
          className="btn btn-sm text-light d-lg-none"
          aria-label="Close sidebar"
        >
          <i className="bi bi-x-lg" />
        </button>
      </div>

      <nav className="flex-grow-1 overflow-auto p-3 d-flex flex-column gap-1" aria-label="Sidebar navigation">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onClose}
            className={({ isActive }) => `op-nav-link ${isActive ? 'active' : ''}`}
          >
            <i className={`bi ${item.icon}`} />
            <span className="text-truncate">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-3" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <Link
          to={mode === 'admin' ? '/dashboard' : '/admin'}
          onClick={onClose}
          className="btn btn-sm btn-outline-light w-100"
        >
          {mode === 'admin' ? 'Student View' : 'Admin Console'}
        </Link>
      </div>
    </aside>
  );
}
