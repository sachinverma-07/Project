import { Link } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import { PageHeader } from '../../components/common/StateBlocks';
import { useOpportunities } from '../../hooks/useOpportunities';
import { getAllUsers } from '../../lib/mockAuth';
import { getApplications, getMessagesMap } from '../../data/mockWorkspace';

export function AdminDashboardPage() {
  const { opportunities } = useOpportunities({ includeAllForAdmin: true });
  const users = getAllUsers();
  const studentsCount = users.filter((u) => u.role === 'student').length;
  const employersCount = users.filter((u) => u.role === 'employer').length;
  const apps = getApplications();
  const pendingVerifications = opportunities.filter((o) => o.verification_status === 'pending_review').length;
  const unreadMessages = Object.values(getMessagesMap())
    .flat()
    .filter((m) => !m.read_by_student || !m.read_by_employer).length;

  let auditEntries: { id: string; action: string; title: string; timestamp: string }[] = [];
  try {
    const raw = localStorage.getItem('opportia_audit_log');
    if (raw) auditEntries = JSON.parse(raw);
  } catch {
    // ignore
  }

  return (
    <AppLayout mode="admin">
      <PageHeader
        title="Admin Control Center"
        subtitle="Full control over opportunities, users, applications, messages, broadcasts, and audit logs."
      />

      <div className="row g-3 mb-4">
        <div className="col-6 col-md-4 col-lg-2">
          <Link to="/admin/students" className="op-card p-3 d-block text-decoration-none h-100" style={{ color: 'inherit' }}>
            <div className="small op-text-secondary fw-semibold">Students</div>
            <div className="fs-3 fw-bold text-primary my-1">{studentsCount}</div>
          </Link>
        </div>
        <div className="col-6 col-md-4 col-lg-2">
          <Link to="/admin/students" className="op-card p-3 d-block text-decoration-none h-100" style={{ color: 'inherit' }}>
            <div className="small op-text-secondary fw-semibold">Employers</div>
            <div className="fs-3 fw-bold text-info my-1">{employersCount}</div>
          </Link>
        </div>
        <div className="col-6 col-md-4 col-lg-2">
          <Link to="/admin/opportunities" className="op-card p-3 d-block text-decoration-none h-100" style={{ color: 'inherit' }}>
            <div className="small op-text-secondary fw-semibold">Opportunities</div>
            <div className="fs-3 fw-bold my-1">{opportunities.length}</div>
          </Link>
        </div>
        <div className="col-6 col-md-4 col-lg-2">
          <Link to="/admin/applications" className="op-card p-3 d-block text-decoration-none h-100" style={{ color: 'inherit' }}>
            <div className="small op-text-secondary fw-semibold">Applications</div>
            <div className="fs-3 fw-bold text-success my-1">{apps.length}</div>
          </Link>
        </div>
        <div className="col-6 col-md-4 col-lg-2">
          <Link to="/admin/verification" className="op-card p-3 d-block text-decoration-none h-100" style={{ color: 'inherit' }}>
            <div className="small op-text-secondary fw-semibold">Pending Queue</div>
            <div className="fs-3 fw-bold text-warning my-1">{pendingVerifications}</div>
          </Link>
        </div>
        <div className="col-6 col-md-4 col-lg-2">
          <Link to="/admin/messages" className="op-card p-3 d-block text-decoration-none h-100" style={{ color: 'inherit' }}>
            <div className="small op-text-secondary fw-semibold">Unread Msgs</div>
            <div className="fs-3 fw-bold text-danger my-1">{unreadMessages}</div>
          </Link>
        </div>
      </div>

      <div className="op-card p-4 mb-4">
        <h2 className="op-heading fs-5 fw-bold mb-3">Quick Actions</h2>
        <div className="d-flex flex-wrap gap-2">
          <Link to="/admin/opportunities" className="btn btn-op-primary btn-sm">Manage Opportunities</Link>
          <Link to="/admin/verification" className="btn btn-op-secondary btn-sm">Verification Queue ({pendingVerifications})</Link>
          <Link to="/admin/students" className="btn btn-op-secondary btn-sm">Manage Users</Link>
          <Link to="/admin/applications" className="btn btn-op-secondary btn-sm">All Applications & CSV</Link>
          <Link to="/admin/messages" className="btn btn-op-secondary btn-sm">Messages Monitor</Link>
          <Link to="/admin/notifications" className="btn btn-op-secondary btn-sm">Broadcast Alerts</Link>
          <Link to="/admin/audit" className="btn btn-op-secondary btn-sm">Audit Log</Link>
        </div>
      </div>

      <div className="op-card p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="op-heading fs-5 fw-bold mb-0">Recent Activity Feed</h2>
          <Link to="/admin/audit" className="small text-decoration-none fw-semibold">Full Audit Log →</Link>
        </div>
        {auditEntries.length === 0 ? (
          <p className="small op-text-secondary mb-0">No administrative activity recorded yet.</p>
        ) : (
          <div className="d-flex flex-column gap-2">
            {auditEntries.slice(0, 5).map((e) => (
              <div key={e.id} className="p-2 px-3 rounded-3 border small d-flex justify-content-between" style={{ borderColor: 'var(--op-border)' }}>
                <span><span className="badge text-bg-light border text-dark me-2">{e.action}</span>{e.title}</span>
                <span className="op-text-secondary">{new Date(e.timestamp).toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
