import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../../components/layout/AppLayout';
import { PageHeader, EmptyState, LoadingSkeleton } from '../../components/common/StateBlocks';
import { OpportunityCard } from '../../components/opportunities/OpportunityCard';
import { useOpportunities } from '../../hooks/useOpportunities';
import { useAuth } from '../../context/AuthContext';
import { evaluateOpportunityEligibility } from '../../lib/eligibility';

const SAVED_KEY = 'opportia_saved';

function readSavedIds(): string[] {
  try {
    const raw = localStorage.getItem(SAVED_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function SavedOpportunitiesPage() {
  const { studentProfile, skills } = useAuth();
  const { opportunities, requirementsByOpp, loading } = useOpportunities();
  const [savedIds, setSavedIds] = useState<string[]>(() => readSavedIds());

  const savedOpps = opportunities.filter((o) => savedIds.includes(o.id));

  const handleUnsave = (oppId: string) => {
    const next = savedIds.filter((id) => id !== oppId);
    setSavedIds(next);
    localStorage.setItem(SAVED_KEY, JSON.stringify(next));
  };

  return (
    <AppLayout>
      <PageHeader
        title="Saved Opportunities"
        subtitle="Opportunities you bookmarked to review and prepare for."
      />

      {loading ? (
        <LoadingSkeleton count={3} />
      ) : savedOpps.length === 0 ? (
        <EmptyState
          icon="bi-bookmark"
          title="No saved opportunities yet"
          message="Bookmark verified scholarships, internships, or fellowships from Explore."
          action={
            <Link to="/explore" className="btn btn-op-primary btn-sm">
              Explore Opportunities
            </Link>
          }
        />
      ) : (
        <div className="row g-4">
          {savedOpps.map((opp) => (
            <div key={opp.id} className="col-md-6 col-lg-4">
              <OpportunityCard
                opportunity={opp}
                evaluation={evaluateOpportunityEligibility(
                  studentProfile,
                  skills,
                  opp,
                  requirementsByOpp[opp.id] ?? []
                )}
                isSaved={true}
                onToggleSave={handleUnsave}
              />
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
}
