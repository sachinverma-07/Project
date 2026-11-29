import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateOperator, evaluateOpportunityEligibility } from '../src/lib/eligibility.ts';
import type { EligibilityRequirementRow, OpportunityRow } from '../src/types/opportunity.ts';
import type { StudentProfileRow } from '../src/types/auth.ts';

const baseOpp: OpportunityRow = {
  id: 'opp-1',
  title: 'PM-USP Scholarship',
  title_hi: null,
  organization: 'Ministry of Education',
  category_slug: 'scholarship',
  description: 'Undergraduate merit-cum-means scholarship for engineering students',
  description_hi: null,
  benefits: '₹12,000/year',
  location: 'All India',
  mode: 'online',
  deadline: null,
  is_rolling: true,
  official_url: 'https://scholarships.gov.in/',
  source_url: 'https://scholarships.gov.in/',
  last_verified_at: new Date().toISOString(),
  verification_status: 'verified',
  verified_by: null,
  is_published: true,
  eligible_education_levels: ['undergraduate'],
  eligible_years: [1, 2, 3],
  min_percentage: null,
  max_income_lpa: 4.5,
  required_skills: ['Python'],
  required_documents: ['marksheet_12', 'income_certificate'],
  application_steps: ['Apply on NSP'],
  eligibility_summary: 'UG student, income <= 4.5 LPA',
  created_at: '',
  updated_at: '',
};

const reqs: EligibilityRequirementRow[] = [
  {
    id: 'r1',
    opportunity_id: 'opp-1',
    field_name: 'education_level',
    operator: 'in',
    expected_value: ['undergraduate'],
    is_mandatory: true,
    label: 'Education Level',
    explanation: 'Must be Undergraduate',
  },
  {
    id: 'r2',
    opportunity_id: 'opp-1',
    field_name: 'max_income_lpa',
    operator: 'lte',
    expected_value: 4.5,
    is_mandatory: true,
    label: 'Family Income Cap',
    explanation: 'Income <= 4.5 LPA',
  },
];

const completeStudent: Partial<StudentProfileRow> = {
  education_level: 'undergraduate',
  income_bracket: 'below_2_5l',
  preferred_categories: ['Scholarships'],
  career_goal: 'engineering',
};

test('operators eq, neq, in, gte, lte, contains, exists work deterministically', () => {
  assert.equal(evaluateOperator('Rajasthan', 'eq', 'rajasthan'), 'satisfied');
  assert.equal(evaluateOperator('Rajasthan', 'neq', 'Delhi'), 'satisfied');
  assert.equal(evaluateOperator('undergraduate', 'in', ['undergraduate', 'diploma']), 'satisfied');
  assert.equal(evaluateOperator(82, 'gte', 80), 'satisfied');
  assert.equal(evaluateOperator(2.5, 'lte', 4.5), 'satisfied');
  assert.equal(evaluateOperator(['Python', 'SQL'], 'contains', 'sql'), 'satisfied');
  assert.equal(evaluateOperator('Kota', 'exists', true), 'satisfied');
  assert.equal(evaluateOperator(undefined, 'exists', true), 'uncertain');
});

test('complete matching student is marked eligible', () => {
  const res = evaluateOpportunityEligibility(completeStudent, [{ skill_name: 'Python' }], baseOpp, reqs);
  assert.equal(res.state, 'eligible');
  assert.equal(res.satisfied.length, 2);
  assert.equal(res.missing.length, 0);
  assert.equal(res.uncertain.length, 0);
  assert.ok(res.matchScore >= 85);
});

test('partial/missing data NEVER produces eligible (returns potentially_eligible)', () => {
  const partialStudent: Partial<StudentProfileRow> = {
    education_level: 'undergraduate',
    income_bracket: 'prefer_not_to_say',
  };
  const res = evaluateOpportunityEligibility(partialStudent, [], baseOpp, reqs);
  assert.equal(res.state, 'potentially_eligible');
  assert.equal(res.uncertain.length, 1);
});

test('conflicting mandatory data returns not_eligible', () => {
  const conflictingStudent: Partial<StudentProfileRow> = {
    education_level: 'school',
    income_bracket: 'below_2_5l',
  };
  const res = evaluateOpportunityEligibility(conflictingStudent, [], baseOpp, reqs);
  assert.equal(res.state, 'not_eligible');
  assert.equal(res.missing.length, 1);
});
