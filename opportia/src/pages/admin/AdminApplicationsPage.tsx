import { useMemo, useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { EmptyState, PageHeader } from '../../components/common/StateBlocks';
import {
  getApplications,
  saveApplications,
  type ApplicationStatus,
  type TrackedApplication,
} from '../../data/mockWorkspace';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

function logAdminAction(adminEmail: string, action: string, targetId: string, title: string) {
  try {
    const raw = localStorage.getItem('opportia_audit_log');
    const list = raw ? (JSON.parse(raw) as unknown[]) : [];
    list.unshift({
      id: `audit-${Date.now()}`,
      admin_email: adminEmail,
      action,
      target_id: targetId,
      title,
      timestamp: new Date().toISOString(),
    });
    localStorage.setItem('opportia_audit_log', JSON.stringify(list));
  } catch {
    // ignore
  }
}

export function AdminApplicationsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [apps, setApps] = useState<TrackedApplication[]>(() => getApplications());
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ApplicationStatus>('all');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return apps.filter((a) => {
      const matchesQ =
        !q ||
        (a.student_name || '').toLowerCase().includes(q) ||
        (a.student_email || '').toLowerCase().includes(q) ||
        a.opportunity_title.toLowerCase().includes(q) ||
        a.organization.toLowerCase().includes(q);
      const matchesS = statusFilter === 'all' || a.status === statusFilter;
      return matchesQ && matchesS;
    });
  }, [apps, search, statusFilter]);

  const updateStatus = (app: TrackedApplication, status: ApplicationStatus) => {
    const next = apps.map((a) =>
      a.id === app.id ? { ...a, status, updated_at: new Date().toISOString() } : a
    );
    setApps(next);
    saveApplications(next);
    logAdminAction(user?.email || 'admin@opportia.com', `admin_update_application_${status}`, app.id, app.opportunity_title);
    showToast('Application status updated.', 'success');
  };

  const saveAdminNote = (app: TrackedApplication) => {
    const adminNote = noteDrafts[app.id] ?? app.admin_notes ?? '';
    const next = apps.map((a) =>
      a.id === app.id ? { ...a, admin_notes: adminNote, updated_at: new Date().toISOString() } : a
    );
    setApps(next);
    saveApplications(next);
    logAdminAction(user?.email || 'admin@opportia.com', 'admin_add_application_note', app.id, app.opportunity_title);
    showToast('Admin note saved.', 'success');
  };

  const exportCsv = () => {
    const headers = ['ID', 'Student Name', 'Student Email', 'Opportunity', 'Organization', 'Applied At', 'Status', 'Notes', 'Admin Notes'];
    const escape = (v: string) => `"${(v || '').replace(/"/g, '""')}"`;
    const rows = filtered.map((a) =>
      [
        a.id,
        a.student_name || '',
        a.student_email || '',
        a.opportunity_title,
        a.organization,
        a.applied_at,
        a.status,
        a.notes,
        a.admin_notes || '',
      ]
        .map(escape)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `opportia_applications_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filtered.length} applications as CSV.`, 'success');
  };

  return (
    <AppLayout mode="admin">
      <PageHeader
        title="All Student Applications"
        subtitle="Manage applications across all students and employers, add admin notes, or export CSV."
        action={
          <button type="button" onClick={exportCsv} className="btn btn-op-primary btn-sm">
            <i className="bi bi-download me-1" />
            Export CSV
          </button>
        }
      />

      <div className="op-card p-3 mb-4">
        <div className="row g-2">
          <div className="col-md-7">
            <input
              type="search"
              className="form-control form-control-sm"
              placeholder="Search by student, email, opportunity, or organization..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="col-md-5">
            <select
              className="form-select form-select-sm"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | ApplicationStatus)}
            >
              <option value="all">All Statuses ({apps.length})</option>
              <option value="applied">Applied</option>
              <option value="under_review">Under Review</option>
              <option value="shortlisted">Shortlisted</option>
              <option value="selected">Selected</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon="bi-kanban" title="No applications found" message="Try clearing filters." />
      ) : (
        <div className="d-flex flex-column gap-3">
          {filtered.map((app) => (
            <div key={app.id} className="op-card p-4">
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                <div>
                  <div className="fw-bold">{app.opportunity_title}</div>
                  <div className="small op-text-secondary">
                    Student: <strong>{app.student_name}</strong> ({app.student_email}) · Org: {app.organization} ·{' '}
                    {new Date(app.applied_at).toLocaleDateString('en-IN')}
                  </div>
                </div>
                <select
                  className="form-select form-select-sm"
                  style={{ width: '160px' }}
                  value={app.status}
                  onChange={(e) => updateStatus(app, e.target.value as ApplicationStatus)}
                >
                  <option value="applied">Applied</option>
                  <option value="under_review">Under Review</option>
                  <option value="shortlisted">Shortlisted</option>
                  <option value="selected">Selected</option>
                  <option value="rejected">Rejected</option>
                </select>
              </div>
              <div className="d-flex gap-2 mt-2">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Add admin note..."
                  value={noteDrafts[app.id] !== undefined ? noteDrafts[app.id] : app.admin_notes || ''}
                  onChange={(e) => setNoteDrafts((p) => ({ ...p, [app.id]: e.target.value }))}
                />
                <button type="button" onClick={() => saveAdminNote(app)} className="btn btn-op-secondary btn-sm">
                  Save Admin Note
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
