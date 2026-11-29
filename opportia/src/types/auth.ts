export type UserRole = 'student' | 'mentor' | 'admin';

export interface ProfileRow {
  id: string;
  role: UserRole;
  full_name: string;
  email: string;
  phone: string | null;
  avatar_url: string | null;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface StudentProfileRow {
  id: string;
  user_id: string;
  education_level: string | null;
  institution: string | null;
  course: string | null;
  academic_year: number | null;
  graduation_year: number | null;
  location: string | null;
  state: string | null;
  career_goal: string | null;
  preferred_categories: string[];
  income_bracket: string | null;
  social_category: string | null;
  gender: string | null;
  date_of_birth: string | null;
  profile_completion: number;
  created_at: string;
  updated_at: string;
}

export interface StudentSkillRow {
  id: string;
  user_id: string;
  skill_name: string;
  proficiency: string;
  created_at: string;
}

export function calculateStudentCompletion(
  profile: Partial<ProfileRow> | null,
  student: Partial<StudentProfileRow> | null,
  skillsCount: number
): number {
  const checks = [
    Boolean(profile?.full_name?.trim()),
    Boolean(student?.education_level),
    Boolean(student?.institution?.trim()),
    Boolean(student?.course?.trim()),
    Boolean(student?.academic_year),
    Boolean(student?.state?.trim()),
    Boolean(student?.career_goal?.trim()),
    (student?.preferred_categories?.length ?? 0) > 0,
    skillsCount > 0,
  ];
  const done = checks.filter(Boolean).length;
  return Math.round((done / checks.length) * 100);
}
