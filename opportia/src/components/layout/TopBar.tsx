import { Link, useNavigate } from 'react-router-dom';
import { ThemeToggle } from '../common/ThemeToggle';
import { useAuth } from '../../context/AuthContext';

export function TopBar({ onOpenMobile }: { onOpenMobile: () => void }) {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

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
        <Link to="/notifications" className="btn btn-op-secondary btn-sm" aria-label="Notifications">
          <i className="bi bi-bell" />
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
