import { Link } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import { PageHeader } from '../../components/common/StateBlocks';
import { useAuth } from '../../context/AuthContext';
import { getEmployerStoredOpportunities } from '../../hooks/useOpportunities';
import { getApplications, getEmployerProfile } from '../../data/mockWorkspace';

export function EmployerDashboardPage() {
  const { user } = useAuth();
  const empProfile = getEmployerProfile();
  const allEmployerOpps = getEmployerStoredOpportunities().filter(
    (o) => !user?.email || o.posted_by?.toLowerCase() === user.email.toLowerCase() || o.company_name === empProfile.company_name
  );
  const oppIds = new Set(allEmployerOpps.map((o) => o.id));
  const myApps = getApplications().filter((a) => oppIds.has(a.opportunity_id));

  const activeCount = allEmployerOpps.filter((o) => o.status !== 'closed' && o.status !== 'archived').length;
  const closedCount = allEmployerOpps.filter((o) => o.status === 'closed' || o.status === 'archived').length;
  const shortlistedCount = myApps.filter((a) => a.status === 'shortlisted' || a.status === 'selected').length;

  return (
    <AppLayout mode="employer">
      <PageHeader
        title={`Welcome, ${empProfile.company_name}`}
        subtitle={`${empProfile.industry} · ${empProfile.location}`}
        action={
          <Link to="/employer/opportunities" className="btn btn-op-primary btn-sm">
            <i className="bi bi-plus-lg me-1" />
            Post Opportunity
          </Link>
        }
      />

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg">
          <div className="op-card p-3 h-100">
            <div className="small op-text-secondary fw-semibold">Total Posted</div>
            <div className="fs-2 fw-bold text-primary my-1">{allEmployerOpps.length}</div>
            <div className="small op-text-secondary">Opportunities</div>
          </div>
        </div>
        <div className="col-6 col-lg">
          <div className="op-card p-3 h-100">
            <div className="small op-text-secondary fw-semibold">Active</div>
            <div className="fs-2 fw-bold text-success my-1">{activeCount}</div>
            <div className="small op-text-secondary">Open cycles</div>
          </div>
        </div>
        <div className="col-6 col-lg">
          <div className="op-card p-3 h-100">
            <div className="small op-text-secondary fw-semibold">Closed</div>
            <div className="fs-2 fw-bold text-secondary my-1">{closedCount}</div>
            <div className="small op-text-secondary">Closed / Archived</div>
          </div>
        </div>
        <div className="col-6 col-lg">
          <div className="op-card p-3 h-100">
            <div className="small op-text-secondary fw-semibold">Applications</div>
            <div className="fs-2 fw-bold my-1">{myApps.length}</div>
            <div className="small op-text-secondary">Received</div>
          </div>
        </div>
        <div className="col-12 col-lg">
          <div className="op-card p-3 h-100">
            <div className="small op-text-secondary fw-semibold">Shortlisted</div>
            <div className="fs-2 fw-bold text-warning my-1">{shortlistedCount}</div>
            <div className="small op-text-secondary">Candidates</div>
          </div>
        </div>
      </div>

      <div className="op-card p-4 mb-4">
        <h2 className="op-heading fs-5 fw-bold mb-3">Quick Actions</h2>
        <div className="d-flex flex-wrap gap-2">
          <Link to="/employer/opportunities" className="btn btn-op-primary btn-sm">
            Post / Manage Opportunities
          </Link>
          <Link to="/employer/applications" className="btn btn-op-secondary btn-sm">
            View Applications ({myApps.length})
          </Link>
          <Link to="/employer/applications" className="btn btn-op-secondary btn-sm">
            Messages
          </Link>
          <Link to="/employer/profile" className="btn btn-op-secondary btn-sm">
            Company Profile
          </Link>
        </div>
      </div>

      <div className="op-card p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="op-heading fs-5 fw-bold mb-0">Recent Applications</h2>
          <Link to="/employer/applications" className="small text-decoration-none fw-semibold">
            Manage all →
          </Link>
        </div>
        {myApps.length === 0 ? (
          <p className="small op-text-secondary mb-0">No applications received yet.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-sm align-middle small mb-0">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Opportunity</th>
                  <th>Applied</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {myApps.slice(0, 5).map((app) => (
                  <tr key={app.id}>
                    <td>
                      <div className="fw-semibold">{app.student_name}</div>
                      <div className="op-text-secondary">{app.student_email}</div>
                    </td>
                    <td>{app.opportunity_title}</td>
                    <td>{new Date(app.applied_at).toLocaleDateString('en-IN')}</td>
                    <td>
                      <span className="badge rounded-pill text-bg-primary text-capitalize">
                        {app.status.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
