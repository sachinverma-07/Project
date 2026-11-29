import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import { EmptyState, PageHeader } from '../../components/common/StateBlocks';
import { getNotifications, saveNotifications, type NotificationEntry } from '../../data/mockWorkspace';
import { useToast } from '../../context/ToastContext';

export function NotificationsPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [items, setItems] = useState<NotificationEntry[]>(() => getNotifications());
  const [filter, setFilter] = useState<'all' | 'unread' | 'deadline' | 'verification' | 'system'>('all');
  const [search, setSearch] = useState('');

  const unreadCount = items.filter((n) => !n.is_read).length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((n) => {
      const matchesSearch = !q || n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q);
      if (!matchesSearch) return false;
      if (filter === 'unread') return !n.is_read;
      if (filter !== 'all') return n.type === filter;
      return true;
    });
  }, [items, filter, search]);

  const toggleRead = (id: string) => {
    const next = items.map((n) => (n.id === id ? { ...n, is_read: !n.is_read } : n));
    setItems(next);
    saveNotifications(next);
  };

  const openNotification = (n: NotificationEntry) => {
    if (!n.is_read) {
      const next = items.map((item) => (item.id === n.id ? { ...item, is_read: true } : item));
      setItems(next);
      saveNotifications(next);
    }
    navigate(n.link || '/explore');
  };

  const markAllRead = () => {
    const next = items.map((n) => ({ ...n, is_read: true }));
    setItems(next);
    saveNotifications(next);
    showToast('All notifications marked as read.', 'success');
  };

  return (
    <AppLayout>
      <PageHeader
        title="Notifications"
        subtitle={`Stay updated on approaching deadlines and verified sources (${unreadCount} unread).`}
        action={
          unreadCount > 0 ? (
            <button type="button" onClick={markAllRead} className="btn btn-op-primary btn-sm">
              <i className="bi bi-check2-all me-1" />
              Mark All Read
            </button>
          ) : null
        }
      />

      <div className="op-card p-3 mb-4">
        <div className="row g-2">
          <div className="col-md-7">
            <input
              type="search"
              className="form-control form-control-sm"
              placeholder="Search notifications..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="col-md-5">
            <select
              className="form-select form-select-sm"
              value={filter}
              onChange={(e) => setFilter(e.target.value as typeof filter)}
            >
              <option value="all">All Notifications ({items.length})</option>
              <option value="unread">Unread Only ({unreadCount})</option>
              <option value="deadline">Deadline Alerts</option>
              <option value="verification">Source Verifications</option>
              <option value="system">System Updates</option>
            </select>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon="bi-bell"
          title="No notifications"
          message="No notifications match the selected filter."
        />
      ) : (
        <div className="d-flex flex-column gap-3">
          {filtered.map((n) => (
            <div
              key={n.id}
              className={`op-card p-4 d-flex flex-wrap justify-content-between align-items-start gap-3 ${
                !n.is_read ? 'border-primary' : ''
              }`}
            >
              <div
                role="button"
                tabIndex={0}
                onClick={() => openNotification(n)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') openNotification(n);
                }}
                style={{ cursor: 'pointer', flex: 1 }}
              >
                <div className="d-flex align-items-center gap-2 mb-1">
                  <span className="badge rounded-pill text-bg-light border text-uppercase">{n.type}</span>
                  {!n.is_read && <span className="badge rounded-pill text-bg-primary">New</span>}
                </div>
                <h2 className="op-heading fs-6 fw-bold mb-1">{n.title}</h2>
                <p className="small op-text-secondary mb-1">{n.body}</p>
                <div className="small op-text-secondary">
                  {new Date(n.created_at).toLocaleString('en-IN')} · <span className="text-primary">Click to open →</span>
                </div>
              </div>
              <button type="button" onClick={() => toggleRead(n.id)} className="btn btn-op-secondary btn-sm">
                {n.is_read ? 'Mark Unread' : 'Mark Read'}
              </button>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
