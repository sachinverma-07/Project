import { Link } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import { PageHeader } from '../../components/common/StateBlocks';
import { OpportunityCard } from '../../components/opportunities/OpportunityCard';
import { useAuth } from '../../context/AuthContext';
import { useOpportunities } from '../../hooks/useOpportunities';
import { evaluateOpportunityEligibility } from '../../lib/eligibility';
import { calculateStudentCompletion } from '../../types/auth';
import {
  ensureSeededSaved,
  getApplications,
  getDocuments,
  getRoadmapTasks,
  getViewedOpportunities,
} from '../../data/mockWorkspace';

export function DashboardPage() {
  const { profile, studentProfile, skills } = useAuth();
  const { opportunities, requirementsByOpp, loading } = useOpportunities();
  const completionPct = calculateStudentCompletion(profile, studentProfile, skills.length);

  const savedCount = ensureSeededSaved().length;
  const applications = getApplications();
  const appsCount = applications.length;
  const docs = getDocuments();
  const readyDocs = docs.filter((d) => d.status === 'ready').length;
  const roadmap = getRoadmapTasks();
  const doneRoadmap = roadmap.filter((t) => t.is_completed).length;
  const viewedIds = getViewedOpportunities().map((v) => v.opportunity_id);
  const recentlyViewed = viewedIds
    .map((vid) => opportunities.find((o) => o.id === vid))
    .filter((o): o is NonNullable<typeof o> => Boolean(o))
    .slice(0, 3);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const upcomingDeadlines = opportunities
    .filter((o) => o.deadline && new Date(o.deadline) >= today)
    .sort((a, b) => new Date(a.deadline as string).getTime() - new Date(b.deadline as string).getTime())
    .slice(0, 3);

  const ranked = opportunities
    .map((opp) => ({
      opp,
      evalRes: evaluateOpportunityEligibility(
        studentProfile,
        skills,
        opp,
        requirementsByOpp[opp.id] ?? []
      ),
    }))
    .sort((a, b) => b.evalRes.matchScore - a.evalRes.matchScore);

  const matchingCount = ranked.filter((r) => r.evalRes.state !== 'not_eligible').length;

  return (
    <AppLayout>
      <PageHeader
        title={profile?.full_name ? `Welcome, ${profile.full_name}` : 'Student Dashboard'}
        subtitle={
          studentProfile?.course
            ? `${studentProfile.course}${studentProfile.institution ? ` · ${studentProfile.institution}` : ''}`
            : 'Complete your profile to unlock personalized opportunity matching.'
        }
        action={
          <Link to="/profile" className="btn btn-op-primary btn-sm">
            Edit Profile ({completionPct}%)
          </Link>
        }
      />

      <div className="op-card p-3 px-4 mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
          <span className="small fw-semibold">Academic Profile Completeness</span>
          <span className="small fw-bold text-primary">{completionPct}%</span>
        </div>
        <div className="progress" style={{ height: '7px' }}>
          <div className="progress-bar" style={{ width: `${completionPct}%`, backgroundColor: 'var(--op-primary)' }} />
        </div>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-sm-6 col-lg-3">
          <Link to="/matching" className="op-card p-4 d-block text-decoration-none h-100" style={{ color: 'inherit' }}>
            <div className="small op-text-secondary fw-semibold">Matching Opportunities</div>
            <div className="display-6 fw-bold text-primary my-1">{matchingCount}</div>
            <div className="small op-text-secondary">Eligible or potentially eligible</div>
          </Link>
        </div>

        <div className="col-sm-6 col-lg-3">
          <Link to="/applications" className="op-card p-4 d-block text-decoration-none h-100" style={{ color: 'inherit' }}>
            <div className="small op-text-secondary fw-semibold">Applications Tracked</div>
            <div className="display-6 fw-bold text-success my-1">{appsCount}</div>
            <div className="small op-text-secondary">{savedCount} saved opportunities</div>
          </Link>
        </div>

        <div className="col-sm-6 col-lg-3">
          <Link to="/documents" className="op-card p-4 d-block text-decoration-none h-100" style={{ color: 'inherit' }}>
            <div className="small op-text-secondary fw-semibold">Documents Ready</div>
            <div className="display-6 fw-bold text-warning my-1">{readyDocs}/{docs.length}</div>
            <div className="small op-text-secondary">Document Readiness Passport</div>
          </Link>
        </div>

        <div className="col-sm-6 col-lg-3">
          <Link to="/roadmap" className="op-card p-4 d-block text-decoration-none h-100" style={{ color: 'inherit' }}>
            <div className="small op-text-secondary fw-semibold">30-Day Roadmap</div>
            <div className="display-6 fw-bold my-1">{doneRoadmap}/{roadmap.length}</div>
            <div className="small op-text-secondary">Tasks completed</div>
          </Link>
        </div>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-lg-6">
          <div className="op-card p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="op-heading fs-6 fw-bold mb-0">Next 3 Upcoming Deadlines</h2>
              <Link to="/deadlines" className="small text-decoration-none fw-semibold">
                View all →
              </Link>
            </div>
            {upcomingDeadlines.length === 0 ? (
              <p className="small op-text-secondary mb-0">No upcoming deadlines found.</p>
            ) : (
              <div className="d-flex flex-column gap-2">
                {upcomingDeadlines.map((d) => (
                  <Link
                    key={d.id}
                    to={`/opportunities/${d.id}`}
                    className="p-2 px-3 rounded-3 border d-flex justify-content-between align-items-center text-decoration-none"
                    style={{ borderColor: 'var(--op-border)', color: 'inherit' }}
                  >
                    <div className="small">
                      <div className="fw-semibold">{d.title}</div>
                      <div className="op-text-secondary">{d.organization}</div>
                    </div>
                    <span className="badge text-bg-light border text-dark">{d.deadline}</span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="col-lg-6">
          <div className="op-card p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="op-heading fs-6 fw-bold mb-0">Recent Application Activity</h2>
              <Link to="/applications" className="small text-decoration-none fw-semibold">
                Manage ({appsCount}) →
              </Link>
            </div>
            {applications.length === 0 ? (
              <p className="small op-text-secondary mb-0">No applications yet. Click Apply on any opportunity!</p>
            ) : (
              <div className="d-flex flex-column gap-2">
                {applications.slice(0, 3).map((app) => (
                  <Link
                    key={app.id}
                    to={`/opportunities/${app.opportunity_id}`}
                    className="p-2 px-3 rounded-3 border d-flex justify-content-between align-items-center text-decoration-none"
                    style={{ borderColor: 'var(--op-border)', color: 'inherit' }}
                  >
                    <div className="small">
                      <div className="fw-semibold">{app.opportunity_title}</div>
                      <div className="op-text-secondary">
                        Applied {new Date(app.applied_at).toLocaleDateString('en-IN')}
                      </div>
                    </div>
                    <span className="badge rounded-pill text-bg-primary text-capitalize">
                      {app.status.replace('_', ' ')}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="op-section-title mb-0">Recommended Opportunities</h2>
        <Link to="/matching" className="small text-decoration-none fw-semibold">
          See all matches →
        </Link>
      </div>

      {loading ? (
        <div className="small op-text-secondary">Loading recommendations...</div>
      ) : (
        <div className="row g-4">
          {ranked.slice(0, 3).map(({ opp, evalRes }) => (
            <div key={opp.id} className="col-md-6 col-lg-4">
              <OpportunityCard opportunity={opp} evaluation={evalRes} />
            </div>
          ))}
        </div>
      )}

      {recentlyViewed.length > 0 && (
        <div className="mt-5">
          <h2 className="op-section-title mb-3">Recently Viewed</h2>
          <div className="row g-4">
            {recentlyViewed.map((opp) => (
              <div key={opp.id} className="col-md-6 col-lg-4">
                <OpportunityCard opportunity={opp} />
              </div>
            ))}
          </div>
        </div>
      )}
    </AppLayout>
  );
}
