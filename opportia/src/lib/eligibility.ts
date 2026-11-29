import type { StudentProfileRow, StudentSkillRow } from '../types/auth';
import type { EligibilityRequirementRow, OpportunityRow, RequirementOperator } from '../types/opportunity';

export type RequirementStatus = 'satisfied' | 'not_satisfied' | 'uncertain';
export type OverallEligibilityState = 'eligible' | 'potentially_eligible' | 'not_eligible';

export interface EvaluatedRequirement {
  label: string;
  field_name: string;
  status: RequirementStatus;
  is_mandatory: boolean;
  message: string;
}

export interface EligibilityEvaluation {
  state: OverallEligibilityState;
  matchScore: number;
  satisfied: EvaluatedRequirement[];
  missing: EvaluatedRequirement[];
  uncertain: EvaluatedRequirement[];
  missingSkills: string[];
  matchReasons: string[];
  nextSteps: string[];
}

function incomeBracketToMaxLpa(bracket: string | null | undefined): number | null {
  switch (bracket) {
    case 'below_2_5l':
      return 2.5;
    case '2_5l_to_5l':
      return 5.0;
    case '5l_to_8l':
      return 8.0;
    case 'above_8l':
      return 20.0;
    default:
      return null;
  }
}

function getStudentFieldValue(
  fieldName: string,
  student: Partial<StudentProfileRow> | null | undefined,
  skills: string[]
): unknown {
  if (!student) return undefined;
  switch (fieldName) {
    case 'education_level':
      return student.education_level ?? undefined;
    case 'stream':
      return student.stream || student.course || undefined;
    case 'academic_year':
      return student.academic_year ?? undefined;
    case 'graduation_year':
      return student.graduation_year ?? undefined;
    case 'state':
      return student.state ?? undefined;
    case 'location':
      return student.location ?? undefined;
    case 'gender':
      return student.gender && student.gender !== 'prefer_not_to_say' ? student.gender : undefined;
    case 'social_category':
    case 'category': {
      const val = student.category || student.social_category;
      return val && val !== 'prefer_not_to_say' ? val : undefined;
    }
    case 'has_disability':
      return student.has_disability ?? undefined;
    case 'date_of_birth':
      return student.date_of_birth ?? undefined;
    case 'max_income_lpa':
    case 'family_income': {
      if (typeof student.family_income === 'number' && !Number.isNaN(student.family_income)) {
        return student.family_income / 100000;
      }
      return incomeBracketToMaxLpa(student.income_bracket);
    }
    case 'skills':
      return skills.length > 0 ? skills : undefined;
    case 'preferred_categories':
      return student.preferred_categories?.length ? student.preferred_categories : undefined;
    case 'min_percentage':
    case 'marks_percentage': {
      if (student.marks_type === 'cgpa' && typeof student.cgpa === 'number') {
        return Math.round(student.cgpa * 9.5 * 10) / 10;
      }
      if (typeof student.marks_percentage === 'number') {
        return student.marks_percentage;
      }
      if (typeof student.cgpa === 'number') {
        return Math.round(student.cgpa * 9.5 * 10) / 10;
      }
      return (student as Record<string, unknown>).percentage ?? undefined;
    }
    case 'tenth_marks':
      return student.tenth_marks ?? undefined;
    case 'twelfth_marks':
      return student.twelfth_marks ?? undefined;
    case 'family_size':
      return student.family_size ?? undefined;
    case 'first_graduate':
      return student.first_graduate ?? undefined;
    case 'cgpa':
      return student.cgpa ?? undefined;
    default:
      return (student as Record<string, unknown>)[fieldName];
  }
}

function getUncertainHint(fieldName: string): string {
  switch (fieldName) {
    case 'tenth_marks':
      return 'Add your 10th marks percentage to check this requirement.';
    case 'twelfth_marks':
      return 'Add your 12th marks percentage to check this requirement.';
    case 'min_percentage':
    case 'marks_percentage':
      return 'Add your marks percentage (or CGPA) to check this requirement.';
    case 'cgpa':
      return 'Add your CGPA to check this requirement.';
    case 'max_income_lpa':
    case 'family_income':
      return 'Add your annual family income to check this requirement.';
    case 'family_size':
      return 'Add your family size to check this requirement.';
    case 'first_graduate':
      return 'Specify if you are a first-generation graduate to check this requirement.';
    case 'social_category':
    case 'category':
      return 'Select your category (General, OBC, SC, ST, EWS) to check this requirement.';
    case 'education_level':
      return 'Select your education level to check this requirement.';
    case 'stream':
      return 'Add your stream / course to check this requirement.';
    case 'graduation_year':
      return 'Add your graduation year to check this requirement.';
    case 'state':
      return 'Add your state to check this requirement.';
    case 'gender':
      return 'Select your gender to check this requirement.';
    case 'has_disability':
      return 'Specify your disability status to check this requirement.';
    case 'date_of_birth':
      return 'Add your date of birth to check this requirement.';
    case 'skills':
      return 'Add your skills in your profile to check this requirement.';
    default:
      return `Add your ${fieldName.replace(/_/g, ' ')} in your profile to check this requirement.`;
  }
}

export function evaluateOperator(
  actual: unknown,
  operator: RequirementOperator,
  expected: unknown
): RequirementStatus {
  if (operator === 'exists') {
    if (actual === undefined || actual === null || actual === '') return 'uncertain';
    return 'satisfied';
  }

  if (actual === undefined || actual === null || actual === '') {
    return 'uncertain';
  }

  switch (operator) {
    case 'eq':
      return String(actual).toLowerCase() === String(expected).toLowerCase()
        ? 'satisfied'
        : 'not_satisfied';
    case 'neq':
      return String(actual).toLowerCase() !== String(expected).toLowerCase()
        ? 'satisfied'
        : 'not_satisfied';
    case 'in': {
      const arr = Array.isArray(expected) ? expected.map((x) => String(x).toLowerCase()) : [];
      return arr.includes(String(actual).toLowerCase()) ? 'satisfied' : 'not_satisfied';
    }
    case 'gte': {
      const a = Number(actual);
      const b = Number(expected);
      if (Number.isNaN(a) || Number.isNaN(b)) return 'uncertain';
      return a >= b ? 'satisfied' : 'not_satisfied';
    }
    case 'lte': {
      const a = Number(actual);
      const b = Number(expected);
      if (Number.isNaN(a) || Number.isNaN(b)) return 'uncertain';
      return a <= b ? 'satisfied' : 'not_satisfied';
    }
    case 'contains': {
      const target = String(expected).toLowerCase();
      if (Array.isArray(actual)) {
        return actual.some((item) => String(item).toLowerCase() === target)
          ? 'satisfied'
          : 'not_satisfied';
      }
      return String(actual).toLowerCase().includes(target) ? 'satisfied' : 'not_satisfied';
    }
    default:
      return 'uncertain';
  }
}

/**
 * Deterministic 3-State Eligibility & Explainable Match Engine.
 * Never marks a student 'eligible' when required data is missing.
 */
export function evaluateOpportunityEligibility(
  student: Partial<StudentProfileRow> | null | undefined,
  studentSkills: Array<Pick<StudentSkillRow, 'skill_name'>>,
  opportunity: OpportunityRow,
  requirements: EligibilityRequirementRow[] = []
): EligibilityEvaluation {
  const skillNames = studentSkills.map((s) => s.skill_name);
  const skillSet = new Set(skillNames.map((s) => s.trim().toLowerCase()));

  // Build effective requirements from normalized table rows, or fallback to opportunity fields
  const effectiveReqs: EligibilityRequirementRow[] =
    requirements.length > 0
      ? requirements
      : [
          ...(opportunity.eligible_education_levels.length > 0
            ? [
                {
                  id: 'fallback-edu',
                  opportunity_id: opportunity.id,
                  field_name: 'education_level',
                  operator: 'in' as const,
                  expected_value: opportunity.eligible_education_levels,
                  is_mandatory: true,
                  label: 'Education Level',
                  explanation: `Requires: ${opportunity.eligible_education_levels.join(', ')}`,
                },
              ]
            : []),
          ...(opportunity.max_income_lpa !== null
            ? [
                {
                  id: 'fallback-inc',
                  opportunity_id: opportunity.id,
                  field_name: 'max_income_lpa',
                  operator: 'lte' as const,
                  expected_value: opportunity.max_income_lpa,
                  is_mandatory: true,
                  label: 'Family Income Cap',
                  explanation: `Annual family income must be <= ₹${opportunity.max_income_lpa} LPA`,
                },
              ]
            : []),
          ...(opportunity.min_percentage !== null
            ? [
                {
                  id: 'fallback-pct',
                  opportunity_id: opportunity.id,
                  field_name: 'min_percentage',
                  operator: 'gte' as const,
                  expected_value: opportunity.min_percentage,
                  is_mandatory: true,
                  label: 'Minimum Academic Score',
                  explanation: `Requires at least ${opportunity.min_percentage}%`,
                },
              ]
            : []),
        ];

  const satisfied: EvaluatedRequirement[] = [];
  const missing: EvaluatedRequirement[] = [];
  const uncertain: EvaluatedRequirement[] = [];

  for (const req of effectiveReqs) {
    const actual = getStudentFieldValue(req.field_name, student, skillNames);
    const status = evaluateOperator(actual, req.operator, req.expected_value);

    const item: EvaluatedRequirement = {
      label: req.label,
      field_name: req.field_name,
      status,
      is_mandatory: req.is_mandatory,
      message:
        status === 'satisfied'
          ? `${req.label}: Meets requirement`
          : status === 'not_satisfied'
            ? `${req.label}: Does not meet (${req.explanation || 'see official rules'})`
            : `${req.label}: ${getUncertainHint(req.field_name)}`,
    };

    if (status === 'satisfied') satisfied.push(item);
    else if (status === 'not_satisfied') missing.push(item);
    else uncertain.push(item);
  }

  // Missing skills check
  const missingSkills = opportunity.required_skills.filter(
    (s) => !skillSet.has(s.trim().toLowerCase())
  );
  const matchedSkills = opportunity.required_skills.filter((s) =>
    skillSet.has(s.trim().toLowerCase())
  );

  // Determine 3-state result
  const hasMandatoryFailure = missing.some((m) => m.is_mandatory);
  const hasUncertain = uncertain.length > 0;

  let state: OverallEligibilityState = 'eligible';
  if (hasMandatoryFailure) {
    state = 'not_eligible';
  } else if (hasUncertain || effectiveReqs.length === 0 && !student?.education_level) {
    state = 'potentially_eligible';
  }

  // Deterministic Match Score (0 - 100)
  const matchReasons: string[] = [];
  let score = state === 'not_eligible' ? 20 : state === 'potentially_eligible' ? 55 : 70;

  if (satisfied.length > 0) {
    score += Math.min(15, satisfied.length * 5);
    matchReasons.push(`Meets ${satisfied.length} eligibility rule(s)`);
  }

  if (opportunity.required_skills.length > 0) {
    const skillRatio = matchedSkills.length / opportunity.required_skills.length;
    score += Math.round(skillRatio * 15);
    if (matchedSkills.length > 0) {
      matchReasons.push(`Matches ${matchedSkills.length}/${opportunity.required_skills.length} required skills`);
    }
  } else {
    score += 10;
  }

  const prefCats = (student?.preferred_categories ?? []).map((c) => c.toLowerCase());
  if (prefCats.some((c) => c.includes(opportunity.category_slug) || opportunity.category_slug.includes(c.slice(0, 5)))) {
    score += 5;
    matchReasons.push('Matches your preferred opportunity category');
  }

  if (
    student?.career_goal &&
    opportunity.description.toLowerCase().includes(student.career_goal.toLowerCase().split(' ')[0] ?? '')
  ) {
    score += 5;
    matchReasons.push('Aligns with your career goal');
  }

  const matchScore = Math.max(5, Math.min(99, score));

  // Actionable next steps in simple English
  const nextSteps: string[] = [];
  if (uncertain.length > 0) {
    nextSteps.push(`Complete missing profile fields: ${uncertain.map((u) => u.label).join(', ')}.`);
  }
  if (missingSkills.length > 0) {
    nextSteps.push(`Build missing skills: ${missingSkills.join(', ')}.`);
  }
  if (opportunity.required_documents.length > 0) {
    nextSteps.push(
      `Prepare required documents: ${opportunity.required_documents.map((d) => d.replace(/_/g, ' ')).join(', ')}.`
    );
  }
  if (nextSteps.length === 0) {
    nextSteps.push('You meet all checked conditions. Verify final dates on the official portal and apply.');
  }

  return {
    state,
    matchScore,
    satisfied,
    missing,
    uncertain,
    missingSkills,
    matchReasons,
    nextSteps,
  };
}
