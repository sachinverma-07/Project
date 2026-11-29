import { useCallback, useEffect, useState } from 'react';
import { MOCK_CATEGORIES, MOCK_OPPORTUNITIES } from '../data/opportunities';
import type {
  EligibilityRequirementRow,
  OpportunityCategoryRow,
  OpportunityRow,
} from '../types/opportunity';

const ADMIN_OPPS_KEY = 'opportia_admin_opportunities';
const EMPLOYER_OPPS_KEY = 'opportia_employer_opportunities';
const DELETED_OPPS_KEY = 'opportia_deleted_opportunities';

const DEFAULT_EMPLOYER_OPPS: OpportunityRow[] = [
  {
    id: 'emp-opp-1',
    title: 'TechNova Frontend Engineering Intern (React & TypeScript)',
    title_hi: null,
    organization: 'TechNova Solutions',
    company_name: 'TechNova Solutions',
    posted_by: 'employer@opportia.com',
    category_slug: 'internship',
    description: '6-month paid frontend engineering internship working on React 19, TypeScript, and modern SaaS dashboards.',
    description_hi: null,
    benefits: '₹22,000/month stipend + Pre-Placement Offer (PPO) opportunity',
    location: 'Bengaluru / Hybrid',
    mode: 'hybrid',
    deadline: '2026-12-18',
    is_rolling: false,
    official_url: 'https://technova.example.com/careers/frontend-intern',
    source_url: 'https://technova.example.com/careers',
    last_verified_at: '2026-11-25T10:00:00.000Z',
    verification_status: 'verified',
    verified_by: 'admin@opportia.com',
    is_published: true,
    status: 'open',
    eligible_education_levels: ['undergraduate', 'postgraduate'],
    eligible_years: [2, 3, 4],
    min_percentage: 65,
    max_income_lpa: null,
    required_skills: ['Programming', 'Web Development', 'Git'],
    required_documents: ['resume', 'college_marksheet'],
    application_steps: ['Apply on OPPORTIA', 'Complete 45-min React task', 'Technical interview'],
    eligibility_summary: 'UG/PG CS/IT students with Programming & Web Development skills',
    created_at: '2026-11-20T10:00:00.000Z',
    updated_at: '2026-11-25T10:00:00.000Z',
  },
  {
    id: 'emp-opp-2',
    title: 'TechNova Data Analytics Trainee Fellowship',
    title_hi: null,
    organization: 'TechNova Solutions',
    company_name: 'TechNova Solutions',
    posted_by: 'employer@opportia.com',
    category_slug: 'fellowship',
    description: '12-week mentored data analytics fellowship covering SQL, Python pipelines, and BI dashboards.',
    description_hi: null,
    benefits: '₹18,000/month stipend + completion certificate',
    location: 'Remote (All India)',
    mode: 'online',
    deadline: '2026-12-04',
    is_rolling: false,
    official_url: 'https://technova.example.com/careers/data-fellowship',
    source_url: 'https://technova.example.com/careers',
    last_verified_at: '2026-11-25T10:00:00.000Z',
    verification_status: 'verified',
    verified_by: 'admin@opportia.com',
    is_published: true,
    status: 'open',
    eligible_education_levels: ['undergraduate', 'postgraduate', 'diploma'],
    eligible_years: [2, 3, 4],
    min_percentage: 60,
    max_income_lpa: null,
    required_skills: ['Data Analysis', 'SQL', 'Python'],
    required_documents: ['resume', 'id_card'],
    application_steps: ['Apply on OPPORTIA', 'Submit SQL assessment'],
    eligibility_summary: 'Students with Data Analysis & SQL fundamentals',
    created_at: '2026-11-22T10:00:00.000Z',
    updated_at: '2026-11-25T10:00:00.000Z',
  },
  {
    id: 'emp-opp-3',
    title: 'TechNova Campus Innovation Hackathon 2027',
    title_hi: null,
    organization: 'TechNova Solutions',
    company_name: 'TechNova Solutions',
    posted_by: 'employer@opportia.com',
    category_slug: 'competition',
    description: 'Build an AI-assisted productivity tool for Indian college campuses in teams of 2–4 students.',
    description_hi: null,
    benefits: '₹1,50,000 prize pool + fast-track internship interviews',
    location: 'Online + Bengaluru Finale',
    mode: 'hybrid',
    deadline: '2027-01-20',
    is_rolling: false,
    official_url: 'https://technova.example.com/hackathon',
    source_url: 'https://technova.example.com/hackathon',
    last_verified_at: '2026-11-28T10:00:00.000Z',
    verification_status: 'pending_review',
    verified_by: null,
    is_published: false,
    status: 'open',
    eligible_education_levels: ['undergraduate', 'postgraduate'],
    eligible_years: [1, 2, 3, 4],
    min_percentage: null,
    max_income_lpa: null,
    required_skills: ['Programming', 'Communication'],
    required_documents: ['id_card', 'resume'],
    application_steps: ['Register team', 'Submit prototype demo'],
    eligibility_summary: 'Open to all UG/PG college teams across India',
    created_at: '2026-11-28T10:00:00.000Z',
    updated_at: '2026-11-28T10:00:00.000Z',
  },
];

export function getEmployerStoredOpportunities(): OpportunityRow[] {
  try {
    const raw = localStorage.getItem(EMPLOYER_OPPS_KEY);
    if (raw) return JSON.parse(raw) as OpportunityRow[];
  } catch {
    // ignore
  }
  localStorage.setItem(EMPLOYER_OPPS_KEY, JSON.stringify(DEFAULT_EMPLOYER_OPPS));
  return DEFAULT_EMPLOYER_OPPS;
}

export function saveEmployerStoredOpportunities(items: OpportunityRow[]): void {
  localStorage.setItem(EMPLOYER_OPPS_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event('opportia-opportunities-updated'));
}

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
  window.dispatchEvent(new Event('opportia-opportunities-updated'));
}

export function getDeletedOpportunityIds(): string[] {
  try {
    const raw = localStorage.getItem(DELETED_OPPS_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function deleteAdminOpportunityById(id: string): void {
  const adminItems = getAdminStoredOpportunities().filter((o) => o.id !== id);
  saveAdminStoredOpportunities(adminItems);
  const empItems = getEmployerStoredOpportunities().filter((o) => o.id !== id);
  saveEmployerStoredOpportunities(empItems);
  const deleted = new Set(getDeletedOpportunityIds());
  deleted.add(id);
  localStorage.setItem(DELETED_OPPS_KEY, JSON.stringify(Array.from(deleted)));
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
    const employerOpps = getEmployerStoredOpportunities();
    const deletedSet = new Set(getDeletedOpportunityIds());
    const overrideMap = new Map(adminOverrides.map((o) => [o.id, o]));

    const mergedEmployer = employerOpps
      .filter((o) => !deletedSet.has(o.id))
      .map((o) => {
        const ov = overrideMap.get(o.id);
        if (ov) {
          overrideMap.delete(o.id);
          return ov;
        }
        return o;
      });

    const mergedBase = MOCK_OPPORTUNITIES.filter((b) => !deletedSet.has(b.opportunity.id)).map((bundle) => {
      const override = overrideMap.get(bundle.opportunity.id);
      if (override) {
        overrideMap.delete(bundle.opportunity.id);
        return override;
      }
      return bundle.opportunity;
    });

    const newAdminItems = Array.from(overrideMap.values()).filter((o) => !deletedSet.has(o.id));
    const all = [...newAdminItems, ...mergedEmployer, ...mergedBase];

    const visible = options?.includeAllForAdmin
      ? all
      : all.filter((o) => o.is_published && o.verification_status === 'verified' && o.status !== 'archived');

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
    window.addEventListener('opportia-opportunities-updated', fetchAll);
    return () => window.removeEventListener('opportia-opportunities-updated', fetchAll);
  }, [fetchAll]);

  return { opportunities, categories, requirementsByOpp, loading, error, refetch: fetchAll };
}
