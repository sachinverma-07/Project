export type VerificationStatus = 'draft' | 'pending_review' | 'verified' | 'expired' | 'rejected';

export interface OpportunityCategoryRow {
  id: string;
  slug: string;
  name: string;
  name_hi: string;
  description: string | null;
  icon: string;
}

export interface OpportunityRow {
  id: string;
  title: string;
  title_hi: string | null;
  organization: string;
  category_slug: string;
  description: string;
  description_hi: string | null;
  benefits: string;
  location: string;
  mode: 'remote' | 'onsite' | 'hybrid' | 'online';
  deadline: string | null;
  is_rolling: boolean;
  official_url: string;
  source_url: string;
  last_verified_at: string;
  verification_status: VerificationStatus;
  verified_by: string | null;
  is_published: boolean;
  eligible_education_levels: string[];
  eligible_years: number[];
  min_percentage: number | null;
  max_income_lpa: number | null;
  required_skills: string[];
  required_documents: string[];
  application_steps: string[];
  eligibility_summary: string;
  posted_by?: string;
  company_name?: string;
  status?: 'open' | 'closed' | 'archived';
  created_at: string;
  updated_at: string;
}

export type RequirementOperator = 'eq' | 'neq' | 'in' | 'gte' | 'lte' | 'contains' | 'exists';

export interface EligibilityRequirementRow {
  id: string;
  opportunity_id: string;
  field_name: string;
  operator: RequirementOperator;
  expected_value: unknown;
  is_mandatory: boolean;
  label: string;
  explanation: string | null;
}
