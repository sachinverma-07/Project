import { useCallback, useEffect, useState } from 'react';
import { MOCK_CATEGORIES, MOCK_OPPORTUNITIES } from '../data/mockOpportunities';
import type {
  EligibilityRequirementRow,
  OpportunityCategoryRow,
  OpportunityRow,
} from '../types/opportunity';

const ADMIN_OPPS_KEY = 'opportia_admin_opportunities';

export function getAdminStoredOpportunities(): OpportunityRow[] {
  try {
    const raw = localStorage.getItem(ADMIN_OPPS_KEY);
    return raw ? (JSON.parse(raw) as OpportunityRow[]) : [];
  } catch {
    return [];
  }
}

export function saveAdminStoredOpportunities(items: OpportunityRow[]): void {
  localStorage.setItem(ADMIN_OPPS_KEY, JSON.stringify(items));
}

export function useOpportunities(options?: { includeAllForAdmin?: boolean }) {
  const [opportunities, setOpportunities] = useState<OpportunityRow[]>([]);
  const [categories] = useState<OpportunityCategoryRow[]>(MOCK_CATEGORIES);
  const [requirementsByOpp, setRequirementsByOpp] = useState<
    Record<string, EligibilityRequirementRow[]>
  >({});
  const [loading, setLoading] = useState(true);
  const [error] = useState<string | null>(null);

  const fetchAll = useCallback(() => {
    setLoading(true);
    const adminOverrides = getAdminStoredOpportunities();
    const overrideMap = new Map(adminOverrides.map((o) => [o.id, o]));

    const mergedBase = MOCK_OPPORTUNITIES.map((bundle) => {
      const override = overrideMap.get(bundle.opportunity.id);
      if (override) {
        overrideMap.delete(bundle.opportunity.id);
        return override;
      }
      return bundle.opportunity;
    });

    const newAdminItems = Array.from(overrideMap.values());
    const all = [...newAdminItems, ...mergedBase];

    const visible = options?.includeAllForAdmin
      ? all
      : all.filter((o) => o.is_published && o.verification_status === 'verified');

    const reqMap: Record<string, EligibilityRequirementRow[]> = {};
    for (const bundle of MOCK_OPPORTUNITIES) {
      reqMap[bundle.opportunity.id] = bundle.requirements;
    }

    setOpportunities(visible);
    setRequirementsByOpp(reqMap);
    setLoading(false);
  }, [options?.includeAllForAdmin]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return { opportunities, categories, requirementsByOpp, loading, error, refetch: fetchAll };
}
