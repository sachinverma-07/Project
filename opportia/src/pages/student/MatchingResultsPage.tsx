import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import { PageHeader, EmptyState, ErrorState, LoadingSkeleton } from '../../components/common/StateBlocks';
import { EligibilityBadge } from '../../components/opportunities/EligibilityBadge';
import { useAuth } from '../../context/AuthContext';
import { useOpportunities } from '../../hooks/useOpportunities';
import { evaluateOpportunityEligibility } from '../../lib/eligibility';

export function MatchingResultsPage() {
  const { studentProfile, skills } = useAuth();
  const { opportunities, requirementsByOpp, loading, error, refetch } = useOpportunities();

  const ranked = useMemo(() => {
    return opportunities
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
  }, [opportunities, studentProfile, skills, requirementsByOpp]);

  return (
    <AppLayout>
      <PageHeader
        title="Explainable Matching Results"
        subtitle="Ranked opportunities using eligibility compatibility, skill overlap, interests, and career goals."
      />

      {error && <ErrorState message={error} onRetry={refetch} />}

      {loading ? (
        <LoadingSkeleton count={3} />
      ) : ranked.length === 0 ? (
        <EmptyState
          icon="bi-bar-chart-steps"
          title="No matches yet"
          message="Verified opportunities will appear here once available."
        />
      ) : (
        <div className="d-flex flex-column gap-3">
          {ranked.map(({ opp, evalRes }) => (
            <div key={opp.id} className="op-card p-4">
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                <div>
                  <h2 className="op-heading fs-5 fw-bold mb-0">
                    <Link to={`/opportunities/${opp.id}`} className="text-decoration-none" style={{ color: 'inherit' }}>
                      {opp.title}
                    </Link>
                  </h2>
                  <div className="small op-text-secondary">{opp.organization}</div>
                </div>
                <div className="d-flex align-items-center gap-2">
                  <span className="badge rounded-pill text-bg-primary">{evalRes.matchScore}% Match</span>
                  <EligibilityBadge state={evalRes.state} />
                </div>
              </div>

              {evalRes.matchReasons.length > 0 && (
                <div className="small mb-2">
                  <strong>Why this matches:</strong> {evalRes.matchReasons.join(' · ')}
                </div>
              )}

              <div className="small op-text-secondary mb-3">
                <span className="text-success fw-semibold me-3">
                  Satisfied: {evalRes.satisfied.length}
                </span>
                <span className="text-warning fw-semibold me-3">
                  Uncertain: {evalRes.uncertain.length}
                </span>
                <span className="text-danger fw-semibold">
                  Missing: {evalRes.missing.length}
                </span>
              </div>

              <div className="d-flex flex-wrap gap-2">
                <Link to="/eligibility" className="btn btn-op-secondary btn-sm">
                  Inspect Eligibility Breakdown
                </Link>
                <Link to={`/opportunities/${opp.id}`} className="btn btn-op-primary btn-sm">
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
