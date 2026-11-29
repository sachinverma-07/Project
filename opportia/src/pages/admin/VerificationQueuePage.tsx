import { AppLayout } from '../../components/layout/AppLayout';
import { PageHeader, EmptyState } from '../../components/common/StateBlocks';
import {
  getAdminStoredOpportunities,
  saveAdminStoredOpportunities,
  useOpportunities,
} from '../../hooks/useOpportunities';
import type { OpportunityRow } from '../../types/opportunity';

export function VerificationQueuePage() {
  const { opportunities, refetch } = useOpportunities({ includeAllForAdmin: true });
  const queue = opportunities.filter((o) => o.verification_status !== 'verified');

  const updateStatus = (opp: OpportunityRow, status: 'verified' | 'rejected') => {
    const now = new Date().toISOString();
    const updated: OpportunityRow = {
      ...opp,
      verification_status: status,
      is_published: status === 'verified',
      last_verified_at: now,
      verified_by: 'admin@opportia.com',
      updated_at: now,
    };
    const existing = getAdminStoredOpportunities();
    const idx = existing.findIndex((i) => i.id === updated.id);
    if (idx >= 0) existing[idx] = updated;
    else existing.unshift(updated);
    saveAdminStoredOpportunities(existing);

    const log = JSON.parse(localStorage.getItem('opportia_audit_log') || '[]');
    log.unshift({
      id: `audit-${Date.now()}`,
      admin_email: 'admin@opportia.com',
      action: `${status}_opportunity`,
      target_id: opp.id,
      title: opp.title,
      timestamp: now,
    });
    localStorage.setItem('opportia_audit_log', JSON.stringify(log));
    refetch();
  };

  return (
    <AppLayout mode="admin">
      <PageHeader
        title="Verification Queue"
        subtitle="Inspect official source URLs before publishing opportunities as Verified."
      />

      {queue.length === 0 ? (
        <EmptyState
          icon="bi-patch-check-fill"
          title="All opportunities are verified"
          message="There are no pending listings in the verification queue."
        />
      ) : (
        <div className="d-flex flex-column gap-3">
          {queue.map((opp) => (
            <div key={opp.id} className="op-card p-4">
              <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                <div>
                  <span className="badge text-bg-warning mb-1">{opp.verification_status}</span>
                  <h2 className="op-heading fs-5 fw-bold mb-0">{opp.title}</h2>
                  <div className="small op-text-secondary">{opp.organization}</div>
                </div>
                <a href={opp.source_url} target="_blank" rel="noopener noreferrer" className="btn btn-op-secondary btn-sm">
                  Inspect Source <i className="bi bi-box-arrow-up-right ms-1" />
                </a>
              </div>
              <p className="small op-text-secondary mb-3">{opp.description}</p>
              <div className="d-flex gap-2">
                <button type="button" onClick={() => updateStatus(opp, 'verified')} className="btn btn-op-primary btn-sm">
                  Approve & Publish Verified
                </button>
                <button type="button" onClick={() => updateStatus(opp, 'rejected')} className="btn btn-outline-danger btn-sm">
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
