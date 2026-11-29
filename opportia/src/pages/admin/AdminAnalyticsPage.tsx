import { AppLayout } from '../../components/layout/AppLayout';
import { PageHeader } from '../../components/common/StateBlocks';
import { useOpportunities } from '../../hooks/useOpportunities';
import { getApplications } from '../../data/mockWorkspace';

export function AdminAnalyticsPage() {
  const { opportunities } = useOpportunities({ includeAllForAdmin: true });
  const apps = getApplications();

  const byCategory: Record<string, number> = {};
  for (const o of opportunities) {
    byCategory[o.category_slug] = (byCategory[o.category_slug] ?? 0) + 1;
  }

  const byStatus: Record<string, number> = {};
  for (const a of apps) {
    byStatus[a.status] = (byStatus[a.status] ?? 0) + 1;
  }

  return (
    <AppLayout mode="admin">
      <PageHeader title="Admin Analytics" subtitle="Live breakdown of opportunities and tracked student applications." />

      <div className="row g-4">
        <div className="col-md-6">
          <div className="op-card p-4 h-100">
            <h2 className="op-section-title mb-3">Opportunities by Category</h2>
            <div className="d-flex flex-column gap-2 small">
              {Object.entries(byCategory).map(([cat, count]) => (
                <div key={cat} className="p-2 px-3 rounded-3 border d-flex justify-content-between">
                  <span className="text-capitalize fw-medium">{cat}</span>
                  <strong>{count}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="op-card p-4 h-100">
            <h2 className="op-section-title mb-3">Applications by Status</h2>
            <div className="d-flex flex-column gap-2 small">
              {Object.entries(byStatus).map(([st, count]) => (
                <div key={st} className="p-2 px-3 rounded-3 border d-flex justify-content-between">
                  <span className="text-capitalize fw-medium">{st}</span>
                  <strong>{count}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
