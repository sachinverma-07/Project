import type { OverallEligibilityState } from '../../lib/eligibility';

export function EligibilityBadge({ state }: { state: OverallEligibilityState }) {
  if (state === 'eligible') {
    return (
      <span className="badge rounded-pill text-bg-success d-inline-flex align-items-center gap-1">
        <i className="bi bi-check-circle-fill" />
        Eligible
      </span>
    );
  }
  if (state === 'potentially_eligible') {
    return (
      <span className="badge rounded-pill text-bg-warning d-inline-flex align-items-center gap-1">
        <i className="bi bi-exclamation-triangle-fill" />
        Potentially Eligible
      </span>
    );
  }
  return (
    <span className="badge rounded-pill text-bg-danger d-inline-flex align-items-center gap-1">
      <i className="bi bi-x-circle-fill" />
      Not Eligible
    </span>
  );
}
