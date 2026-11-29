import React, { useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { PageHeader } from '../../components/common/StateBlocks';
import { getNotifications, saveNotifications, type NotificationEntry } from '../../data/mockWorkspace';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export function AdminBroadcastPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [audience, setAudience] = useState<'students' | 'employers' | 'all'>('students');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [link, setLink] = useState('/explore');
  const [error, setError] = useState<string | null>(null);
  const [recent, setRecent] = useState<NotificationEntry[]>(() => getNotifications());

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) {
      setError('Broadcast title and message are required.');
      return;
    }
    setError(null);
    const entry: NotificationEntry = {
      id: `notif-bc-${Date.now()}`,
      title: `[${audience.toUpperCase()}] ${title.trim()}`,
      body: body.trim(),
      type: 'system',
      is_read: false,
      link: link.trim() || '/explore',
      created_at: new Date().toISOString(),
    };
    const next = [entry, ...getNotifications()];
    saveNotifications(next);
    setRecent(next);

    // Log to audit log
    try {
      const raw = localStorage.getItem('opportia_audit_log');
      const list = raw ? (JSON.parse(raw) as unknown[]) : [];
      list.unshift({
        id: `audit-${Date.now()}`,
        admin_email: user?.email || 'admin@opportia.com',
        action: `broadcast_${audience}`,
        target_id: entry.id,
        title: entry.title,
        timestamp: new Date().toISOString(),
      });
      localStorage.setItem('opportia_audit_log', JSON.stringify(list));
    } catch {
      // ignore
    }

    setTitle('');
    setBody('');
    showToast(`Broadcast notification sent to ${audience}!`, 'success');
  };

  return (
    <AppLayout mode="admin">
      <PageHeader
        title="Broadcast Notifications"
        subtitle="Send announcements to all students or all employers."
      />

      <div className="row g-4">
        <div className="col-lg-6">
          <form onSubmit={handleSend} className="op-card p-4">
            <h2 className="op-heading fs-5 fw-bold mb-3">Compose Broadcast</h2>
            {error && <div className="alert alert-danger small py-2 mb-3">{error}</div>}
            <div className="mb-3">
              <label className="form-label small fw-semibold">Target Audience</label>
              <select
                className="form-select form-select-sm"
                value={audience}
                onChange={(e) => setAudience(e.target.value as typeof audience)}
              >
                <option value="students">All Students</option>
                <option value="employers">All Employers</option>
                <option value="all">Everyone</option>
              </select>
            </div>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Title *</label>
              <input
                className="form-control form-control-sm"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., NSP Scholarship Deadline Extended"
              />
            </div>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Message *</label>
              <textarea
                rows={3}
                className="form-control form-control-sm"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write announcement details..."
              />
            </div>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Target Link</label>
              <input
                className="form-control form-control-sm"
                value={link}
                onChange={(e) => setLink(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-op-primary btn-sm">
              <i className="bi bi-megaphone me-1" /> Send Broadcast
            </button>
          </form>
        </div>

        <div className="col-lg-6">
          <div className="op-card p-4">
            <h2 className="op-heading fs-5 fw-bold mb-3">Recent Notifications ({recent.length})</h2>
            <div className="d-flex flex-column gap-2">
              {recent.slice(0, 6).map((n) => (
                <div key={n.id} className="p-2 px-3 rounded-3 border small" style={{ borderColor: 'var(--op-border)' }}>
                  <div className="fw-semibold">{n.title}</div>
                  <div className="op-text-secondary">{n.body}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
