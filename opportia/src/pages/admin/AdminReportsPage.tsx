import { useState } from 'react';
import { AppLayout } from '../../components/layout/AppLayout';
import { PageHeader, EmptyState } from '../../components/common/StateBlocks';
import { getReports, saveReports, type ReportItem } from '../../data/mockWorkspace';

export function AdminReportsPage() {
  const [reports, setReports] = useState<ReportItem[]>(() => getReports());

  const updateStatus = (id: string, status: 'resolved' | 'dismissed') => {
    const next = reports.map((r) => (r.id === id ? { ...r, status } : r));
    setReports(next);
    saveReports(next);
  };

  return (
    <AppLayout mode="admin">
      <PageHeader title="Reported Listings" subtitle="Review and resolve student-flagged opportunity issues." />

      {reports.length === 0 ? (
        <EmptyState icon="bi-flag" title="No reports" message="All listings look healthy." />
      ) : (
        <div className="d-flex flex-column gap-2">
          {reports.map((rep) => (
            <div key={rep.id} className="op-card p-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
              <div>
                <div className="fw-semibold small">{rep.opportunity_title}</div>
                <div className="small op-text-secondary">{rep.reason}</div>
              </div>
              <div className="d-flex align-items-center gap-2">
                <span className="badge text-bg-light border text-capitalize">{rep.status}</span>
                {rep.status === 'open' && (
                  <>
                    <button type="button" onClick={() => updateStatus(rep.id, 'resolved')} className="btn btn-op-primary btn-sm">Resolve</button>
                    <button type="button" onClick={() => updateStatus(rep.id, 'dismissed')} className="btn btn-op-secondary btn-sm">Dismiss</button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
