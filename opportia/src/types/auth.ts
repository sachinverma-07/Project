export type UserRole = 'student' | 'mentor' | 'employer' | 'admin';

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
  // 10th & 12th academic
  tenth_board?: string | null;
  tenth_school?: string | null;
  tenth_year?: number | null;
  tenth_marks?: number | null;
  twelfth_board?: string | null;
  twelfth_school?: string | null;
  twelfth_year?: number | null;
  twelfth_stream?: string | null;
  twelfth_marks?: number | null;
  // Current education
  education_level: string | null;
  stream: string | null;
  institution: string | null;
  course: string | null;
  academic_year: number | null;
  graduation_year: number | null;
  marks_type: 'percentage' | 'cgpa' | null;
  marks_percentage: number | null;
  cgpa: number | null;
  // Family & Financial
  family_income: number | null;
  family_size?: number | null;
  first_graduate?: 'yes' | 'no' | null;
  parent_occupation?: string | null;
  // Personal
  category: 'general' | 'obc' | 'sc' | 'st' | 'ews' | 'prefer_not_to_say' | null;
  has_disability: 'yes' | 'no' | null;
  location: string | null;
  state: string | null;
  // Goals & Preferences
  career_goal: string | null;
  preferred_categories: string[];
  preferred_location?: string | null;
  preferred_mode?: 'online' | 'offline' | 'hybrid' | null;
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

export function getMissingProfileFields(
  profile: Partial<ProfileRow> | null,
  student: Partial<StudentProfileRow> | null,
  skillsCount: number
): string[] {
  const missing: string[] = [];
  if (!profile?.full_name?.trim()) missing.push('Full Name');
  if (!profile?.phone?.trim()) missing.push('Phone Number');
  if (!student?.education_level) missing.push('Education Level');
  if (!student?.stream?.trim() && !student?.course?.trim()) missing.push('Stream / Course');
  if (!student?.institution?.trim()) missing.push('Institution');
  if (!student?.graduation_year) missing.push('Graduation Year');
  if (student?.marks_percentage == null && student?.cgpa == null) missing.push('Marks / CGPA');
  if (student?.family_income == null && (!student?.income_bracket || student.income_bracket === 'prefer_not_to_say')) {
    missing.push('Annual Family Income');
  }
  const cat = student?.category || student?.social_category;
  if (!cat || cat === 'prefer_not_to_say') missing.push('Category');
  if (!student?.gender || student.gender === 'prefer_not_to_say') missing.push('Gender');
  if (!student?.state?.trim()) missing.push('State');
  if (!student?.date_of_birth) missing.push('Date of Birth');
  if (!student?.has_disability) missing.push('Disability Status');
  if (!student?.career_goal?.trim()) missing.push('Career Goal');
  if (skillsCount === 0) missing.push('Skills');
  return missing;
}

export function calculateStudentCompletion(
  profile: Partial<ProfileRow> | null,
  student: Partial<StudentProfileRow> | null,
  skillsCount: number
): number {
  const totalChecks = 15;
  const missing = getMissingProfileFields(profile, student, skillsCount);
  const done = Math.max(0, totalChecks - missing.length);
  return Math.round((done / totalChecks) * 100);
}
