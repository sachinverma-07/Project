import { Link } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import { PageHeader } from '../../components/common/StateBlocks';
import { OpportunityCard } from '../../components/opportunities/OpportunityCard';
import { useAuth } from '../../context/AuthContext';
import { useOpportunities } from '../../hooks/useOpportunities';
import { evaluateOpportunityEligibility } from '../../lib/eligibility';
import { calculateStudentCompletion } from '../../types/auth';

export function DashboardPage() {
  const { profile, studentProfile, skills } = useAuth();
  const { opportunities, requirementsByOpp, loading } = useOpportunities();
  const completionPct = calculateStudentCompletion(profile, studentProfile, skills.length);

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

      <div className="row g-4 mb-4">
        <div className="col-md-4">
          <div className="op-card p-4 h-100">
            <div className="small op-text-secondary fw-semibold">Profile Completion</div>
            <div className="display-6 fw-bold text-primary my-2">{completionPct}%</div>
            <div className="progress mb-2" style={{ height: '8px' }}>
              <div className="progress-bar bg-primary" style={{ width: `${completionPct}%` }} />
            </div>
            <Link to="/onboarding" className="small text-decoration-none">
              Re-open onboarding steps →
            </Link>
          </div>
        </div>

        <div className="col-md-4">
          <div className="op-card p-4 h-100">
            <div className="small op-text-secondary fw-semibold">Matching Opportunities</div>
            <div className="display-6 fw-bold text-success my-2">{matchingCount}</div>
            <p className="small op-text-secondary mb-2">
              Eligible or potentially eligible opportunities.
            </p>
            <Link to="/matching" className="small text-decoration-none">
              View ranked matches →
            </Link>
          </div>
        </div>

        <div className="col-md-4">
          <div className="op-card p-4 h-100">
            <div className="small op-text-secondary fw-semibold">Verified Skills</div>
            <div className="display-6 fw-bold my-2">{skills.length}</div>
            <p className="small op-text-secondary mb-2">
              {skills.length > 0 ? skills.map((s) => s.skill_name).join(', ') : 'Add skills on your Profile.'}
            </p>
            <Link to="/eligibility" className="small text-decoration-none">
              Open Eligibility Checker →
            </Link>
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
    </AppLayout>
  );
}
