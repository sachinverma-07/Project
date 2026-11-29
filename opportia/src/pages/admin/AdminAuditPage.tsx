import { useMemo, useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { EmptyState, PageHeader } from '../../components/common/StateBlocks';

interface AuditEntry {
  id: string;
  admin_email: string;
  action: string;
  target_id: string;
  title: string;
  timestamp: string;
}

export function AdminAuditPage() {
  const [search, setSearch] = useState('');
  const entries: AuditEntry[] = useMemo(() => {
    try {
      const raw = localStorage.getItem('opportia_audit_log');
      return raw ? (JSON.parse(raw) as AuditEntry[]) : [];
    } catch {
      return [];
    }
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter(
      (e) =>
        !q ||
        e.action.toLowerCase().includes(q) ||
        e.title.toLowerCase().includes(q) ||
        e.admin_email.toLowerCase().includes(q)
    );
  }, [entries, search]);

  return (
    <AppLayout mode="admin">
      <PageHeader
        title="Admin Audit Log"
        subtitle="Complete record of who performed each administrative action and when."
      />

      <div className="op-card p-3 mb-4">
        <input
          type="search"
          className="form-control form-control-sm"
          placeholder="Search audit log by action, target, or admin email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon="bi-journal-text"
          title="No audit events yet"
          message="Admin actions across opportunities, users, applications, and broadcasts appear here."
        />
      ) : (
        <div className="op-card p-3">
          <div className="table-responsive">
            <table className="table table-hover table-sm align-middle small mb-0">
              <thead>
                <tr>
                  <th>Who</th>
                  <th>What</th>
                  <th>Target</th>
                  <th>When</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e) => (
                  <tr key={e.id}>
                    <td>{e.admin_email}</td>
                    <td><span className="badge text-bg-light border text-dark">{e.action}</span></td>
                    <td>{e.title}</td>
                    <td>{new Date(e.timestamp).toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
