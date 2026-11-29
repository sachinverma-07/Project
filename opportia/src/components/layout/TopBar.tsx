import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ThemeToggle } from '../common/ThemeToggle';
import { useAuth } from '../../context/AuthContext';
import { getNotifications } from '../../data/mockWorkspace';

export function TopBar({ onOpenMobile }: { onOpenMobile: () => void }) {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const syncUnread = () => {
      const count = getNotifications().filter((n) => !n.is_read).length;
      setUnreadCount(count);
    };
    syncUnread();
    window.addEventListener('opportia-notifications-updated', syncUnread);
    window.addEventListener('storage', syncUnread);
    return () => {
      window.removeEventListener('opportia-notifications-updated', syncUnread);
      window.removeEventListener('storage', syncUnread);
    };
  }, []);

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <header className="op-topbar sticky-top d-flex align-items-center justify-content-between px-3 px-lg-4">
      <div className="d-flex align-items-center gap-2">
        <button
          type="button"
          onClick={onOpenMobile}
          className="btn btn-op-secondary btn-sm d-lg-none"
          aria-label="Open navigation"
        >
          <i className="bi bi-list" />
        </button>
        <Link to="/explore" className="btn btn-op-secondary btn-sm d-none d-sm-inline-flex align-items-center gap-1">
          <i className="bi bi-search" />
          <span>Search opportunities...</span>
        </Link>
      </div>

      <div className="d-flex align-items-center gap-2">
        <ThemeToggle />
        <Link
          to="/notifications"
          className="btn btn-op-secondary btn-sm position-relative"
          aria-label={`Notifications (${unreadCount} unread)`}
          title="Notifications"
        >
          <i className="bi bi-bell" />
          {unreadCount > 0 && (
            <span
              className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger"
              style={{ fontSize: '0.62rem' }}
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </Link>
        <Link to="/profile" className="btn btn-op-secondary btn-sm d-inline-flex align-items-center gap-1">
          <i className="bi bi-person-circle" />
          <span className="d-none d-md-inline small">{profile?.full_name || 'Profile'}</span>
        </Link>
        {user && (
          <button
            type="button"
            onClick={handleLogout}
            className="btn btn-op-secondary btn-sm"
            aria-label="Log out"
            title="Log out"
          >
            <i className="bi bi-box-arrow-right" />
          </button>
        )}
      </div>
    </header>
  );
}
