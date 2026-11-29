import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import { PageHeader, EmptyState, ErrorState, LoadingSkeleton } from '../../components/common/StateBlocks';
import { EligibilityBadge } from '../../components/opportunities/EligibilityBadge';
import { useAuth } from '../../context/AuthContext';
import { useOpportunities } from '../../hooks/useOpportunities';
import { evaluateOpportunityEligibility } from '../../lib/eligibility';
import { getMissingProfileFields } from '../../types/auth';

export function EligibilityCheckerPage() {
  const { profile, studentProfile, skills } = useAuth();
  const { opportunities, requirementsByOpp, loading, error, refetch } = useOpportunities();
  const [selectedId, setSelectedId] = useState<string>('');
  const missingProfileFields = getMissingProfileFields(profile, studentProfile, skills.length);

  const selectedOpp = opportunities.find((o) => o.id === selectedId) ?? opportunities[0];
  const evaluation = selectedOpp
    ? evaluateOpportunityEligibility(
        studentProfile,
        skills,
        selectedOpp,
        requirementsByOpp[selectedOpp.id] ?? []
      )
    : null;

  return (
    <AppLayout>
      <PageHeader
        title="Deterministic Eligibility Checker"
        subtitle="Select any verified opportunity to inspect Satisfied, Missing, and Uncertain conditions."
      />

      {missingProfileFields.length > 0 && (
        <div className="alert alert-warning d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4" role="alert">
          <div className="small">
            <strong>Complete your profile for accurate eligibility.</strong>{' '}
            Missing: {missingProfileFields.slice(0, 5).join(', ')}
            {missingProfileFields.length > 5 ? ` (+${missingProfileFields.length - 5} more)` : ''}.
          </div>
          <Link to="/profile" className="btn btn-op-primary btn-sm">
            Complete Profile
          </Link>
        </div>
      )}

      {error && <ErrorState message={error} onRetry={refetch} />}

      {loading ? (
        <LoadingSkeleton count={2} />
      ) : opportunities.length === 0 ? (
        <EmptyState
          icon="bi-check2-square"
          title="No verified opportunities available"
          message="Verified opportunities will appear here once published."
        />
      ) : (
        <div className="op-card p-4">
          <label className="form-label small fw-semibold">Choose Opportunity</label>
          <select
            value={selectedOpp?.id ?? ''}
            onChange={(e) => setSelectedId(e.target.value)}
            className="form-select mb-4"
          >
            {opportunities.map((o) => (
              <option key={o.id} value={o.id}>
                {o.title} — {o.organization}
              </option>
            ))}
          </select>

          {selectedOpp && evaluation && (
            <>
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 pb-3 border-bottom" style={{ borderColor: 'var(--op-border)' }}>
                <div>
                  <h2 className="op-heading fs-4 fw-bold mb-0">{selectedOpp.title}</h2>
                  <div className="small op-text-secondary">
                    Match Score: <strong>{evaluation.matchScore}%</strong> ·{' '}
                    <a href={selectedOpp.source_url} target="_blank" rel="noopener noreferrer">
                      Official Source
                    </a>
                  </div>
                </div>
                <EligibilityBadge state={evaluation.state} />
              </div>

              <div className="row g-3 mb-4 small">
                <div className="col-md-4">
                  <div className="p-3 rounded-3 border h-100" style={{ borderColor: 'var(--op-border)' }}>
                    <div className="fw-bold text-success mb-2">
                      <i className="bi bi-check-circle-fill me-1" />
                      Satisfied ({evaluation.satisfied.length})
                    </div>
                    {evaluation.satisfied.length === 0 ? (
                      <p className="op-text-secondary mb-0">None confirmed yet.</p>
                    ) : (
                      <ul className="list-unstyled mb-0 d-flex flex-column gap-1">
                        {evaluation.satisfied.map((r) => (
                          <li key={r.field_name + r.label}>• {r.message}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="p-3 rounded-3 border h-100" style={{ borderColor: 'var(--op-border)' }}>
                    <div className="fw-bold text-warning mb-2">
                      <i className="bi bi-exclamation-triangle-fill me-1" />
                      Missing / Not Met ({evaluation.missing.length})
                    </div>
                    {evaluation.missing.length === 0 ? (
                      <p className="op-text-secondary mb-0">No failed requirements.</p>
                    ) : (
                      <ul className="list-unstyled mb-0 d-flex flex-column gap-1">
                        {evaluation.missing.map((r) => (
                          <li key={r.field_name + r.label}>• {r.message}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                <div className="col-md-4">
                  <div className="p-3 rounded-3 border h-100" style={{ borderColor: 'var(--op-border)' }}>
                    <div className="fw-bold op-text-secondary mb-2">
                      <i className="bi bi-question-circle-fill me-1" />
                      Uncertain ({evaluation.uncertain.length})
                    </div>
                    {evaluation.uncertain.length === 0 ? (
                      <p className="op-text-secondary mb-0">All checked fields provided.</p>
                    ) : (
                      <ul className="list-unstyled mb-0 d-flex flex-column gap-1">
                        {evaluation.uncertain.map((r) => (
                          <li key={r.field_name + r.label}>• {r.message}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-3 mb-3" style={{ backgroundColor: 'var(--op-primary-soft)' }}>
                <h3 className="op-heading fs-6 fw-bold mb-2">What you should do next</h3>
                <ul className="small mb-0 ps-3 d-flex flex-column gap-1">
                  {evaluation.nextSteps.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ul>
              </div>

              <div className="d-flex flex-wrap gap-2">
                <Link to="/profile" className="btn btn-op-secondary btn-sm">
                  Update Profile
                </Link>
                <Link to={`/opportunities/${selectedOpp.id}`} className="btn btn-op-primary btn-sm">
                  Open Opportunity Details
                </Link>
              </div>
            </>
          )}
        </div>
      )}
    </AppLayout>
  );
}
