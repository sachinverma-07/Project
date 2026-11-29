import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { OpportunityRow } from '../../types/opportunity';
import type { EligibilityEvaluation } from '../../lib/eligibility';
import { EligibilityBadge } from './EligibilityBadge';
import { applyToOpportunity, getApplications } from '../../data/mockWorkspace';
import { useToast } from '../../context/ToastContext';

export function OpportunityCard({
  opportunity,
  evaluation,
  isSaved = false,
  onToggleSave,
}: {
  opportunity: OpportunityRow;
  evaluation?: EligibilityEvaluation;
  isSaved?: boolean;
  onToggleSave?: (id: string) => void;
}) {
  const { showToast } = useToast();
  const [applied, setApplied] = useState(() =>
    getApplications().some((a) => a.opportunity_id === opportunity.id)
  );

  useEffect(() => {
    const sync = () => {
      setApplied(getApplications().some((a) => a.opportunity_id === opportunity.id));
    };
    window.addEventListener('opportia-applications-updated', sync);
    return () => window.removeEventListener('opportia-applications-updated', sync);
  }, [opportunity.id]);

  const handleApply = () => {
    const res = applyToOpportunity({
      id: opportunity.id,
      title: opportunity.title,
      organization: opportunity.organization,
    });
    if (res.created) {
      setApplied(true);
      showToast(`Applied to ${opportunity.title}! Tracked in Applications.`, 'success');
    }
  };
  const verifiedDate = new Date(opportunity.last_verified_at).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <article className="op-card p-4 h-100 d-flex flex-column justify-content-between">
      <div>
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
          <span className="badge rounded-pill text-bg-light border text-uppercase">
            {opportunity.category_slug.replace('-', ' ')}
          </span>
          <div className="d-flex align-items-center gap-2">
            {opportunity.verification_status === 'verified' && (
              <span className="op-gold-badge" title={`Verified on ${verifiedDate}`}>
                <i className="bi bi-patch-check-fill" />
                Verified · {verifiedDate}
              </span>
            )}
            {onToggleSave && (
              <button
                type="button"
                onClick={() => onToggleSave(opportunity.id)}
                className={`btn btn-sm ${isSaved ? 'btn-op-primary' : 'btn-op-secondary'}`}
                aria-label={isSaved ? 'Unsave opportunity' : 'Save opportunity'}
              >
                <i className={`bi ${isSaved ? 'bi-bookmark-fill' : 'bi-bookmark'}`} />
              </button>
            )}
          </div>
        </div>

        <h3 className="op-heading fs-5 fw-bold mt-2 mb-1">
          <Link to={`/opportunities/${opportunity.id}`} className="text-decoration-none" style={{ color: 'inherit' }}>
            {opportunity.title}
          </Link>
        </h3>
        <div className="small op-text-secondary mb-3">{opportunity.organization}</div>

        <p
          className="small op-text-secondary mb-3"
          style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
        >
          {opportunity.description}
        </p>

        <div className="p-2 px-3 rounded-3 mb-3 small" style={{ backgroundColor: 'var(--op-primary-soft)' }}>
          <strong>Benefits:</strong> {opportunity.benefits}
        </div>

        {evaluation && (
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
            <EligibilityBadge state={evaluation.state} />
            <span className="small fw-semibold text-primary">
              {evaluation.matchScore}% Match
            </span>
          </div>
        )}

        <div className="d-flex flex-wrap gap-2 small op-text-secondary">
          <span>
            <i className="bi bi-calendar-event me-1" />
            {opportunity.deadline ? `Deadline: ${opportunity.deadline}` : 'Rolling / Annual Cycle'}
          </span>
          <span>·</span>
          <span>
            <i className="bi bi-geo-alt me-1" />
            {opportunity.location}
          </span>
        </div>
      </div>

      <div className="d-flex align-items-center justify-content-between gap-2 pt-3 mt-3 border-top" style={{ borderColor: 'var(--op-border)' }}>
        <Link to={`/opportunities/${opportunity.id}`} className="text-decoration-none small fw-semibold text-primary">
          View Details <i className="bi bi-arrow-right ms-1" />
        </Link>
        <div className="d-flex gap-2">
          <a
            href={opportunity.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-op-secondary btn-sm"
            title="Official source"
          >
            Source
          </a>
          <button
            type="button"
            disabled={applied}
            onClick={handleApply}
            className={`btn btn-sm ${applied ? 'btn-success disabled' : 'btn-op-primary'}`}
          >
            <i className={`bi ${applied ? 'bi-check2-circle' : 'bi-send'} me-1`} />
            {applied ? 'Applied' : 'Apply'}
          </button>
        </div>
      </div>
    </article>
  );
}
