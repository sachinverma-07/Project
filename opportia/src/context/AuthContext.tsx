import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  getStoredUser,
  loginWithMockAuth,
  logoutMockAuth,
  registerWithMockAuth,
  type MockUser,
} from '../lib/mockAuth';
import { DEMO_USERS } from '../data/users';
import type { ProfileRow, StudentProfileRow, StudentSkillRow, UserRole } from '../types/auth';

const PROFILE_STORAGE_KEY = 'opportia_profile';
const SKILLS_STORAGE_KEY = 'opportia_skills';

export interface LocalProfilePayload {
  profile: ProfileRow;
  studentProfile: StudentProfileRow;
}

interface AuthContextValue {
  user: MockUser | null;
  profile: ProfileRow | null;
  studentProfile: StudentProfileRow | null;
  skills: StudentSkillRow[];
  role: UserRole;
  loading: boolean;
  login: (email: string, password: string) => { ok: boolean; role?: UserRole; error?: string };
  register: (
    name: string,
    email: string,
    password: string,
    role?: 'student' | 'employer',
    phone?: string
  ) => { ok: boolean; role?: UserRole; error?: string };
  refreshUserData: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function readLocalProfile(user: MockUser | null): LocalProfilePayload | null {
  if (!user) return null;
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LocalProfilePayload;
      if (parsed.profile?.email?.toLowerCase() === user.email.toLowerCase()) {
        return parsed;
      }
    }
  } catch {
    // ignore
  }

  const now = new Date().toISOString();
  const demo = DEMO_USERS.find((d) => d.email.toLowerCase() === user.email.toLowerCase());
  const pre = demo?.prefilledProfile;

  const payload: LocalProfilePayload = {
    profile: {
      id: user.id,
      role: user.role,
      full_name: user.name,
      email: user.email,
      phone: pre?.phone ?? user.phone ?? null,
      avatar_url: null,
      onboarding_completed: Boolean(pre || user.role !== 'student'),
      created_at: now,
      updated_at: now,
    },
    studentProfile: {
      id: `sp-${user.id}`,
      user_id: user.id,
      tenth_board: pre?.tenth_board ?? null,
      tenth_school: pre?.tenth_school ?? null,
      tenth_year: pre?.tenth_year ?? null,
      tenth_marks: pre?.tenth_marks ?? null,
      twelfth_board: pre?.twelfth_board ?? null,
      twelfth_school: pre?.twelfth_school ?? null,
      twelfth_year: pre?.twelfth_year ?? null,
      twelfth_stream: pre?.twelfth_stream ?? null,
      twelfth_marks: pre?.twelfth_marks ?? null,
      education_level: pre?.education_level ?? 'undergraduate',
      stream: pre?.stream ?? null,
      institution: pre?.institution ?? null,
      course: pre?.course ?? null,
      academic_year: pre?.academic_year ?? null,
      graduation_year: pre?.graduation_year ?? null,
      marks_type: pre?.marks_type ?? 'percentage',
      marks_percentage: pre?.marks_percentage ?? null,
      cgpa: pre?.cgpa ?? null,
      family_income: pre?.family_income ?? null,
      family_size: pre?.family_size ?? null,
      first_graduate: pre?.first_graduate ?? null,
      parent_occupation: pre?.parent_occupation ?? null,
      category: pre?.category ?? 'prefer_not_to_say',
      has_disability: pre?.has_disability ?? 'no',
      location: pre?.location ?? null,
      state: pre?.state ?? null,
      career_goal: pre?.career_goal ?? null,
      preferred_categories: pre?.preferred_categories ?? [],
      preferred_location: pre?.preferred_location ?? null,
      preferred_mode: pre?.preferred_mode ?? 'hybrid',
      income_bracket: pre ? '2_5l_to_5l' : 'prefer_not_to_say',
      social_category: pre?.category ?? 'prefer_not_to_say',
      gender: pre?.gender ?? 'prefer_not_to_say',
      date_of_birth: pre?.date_of_birth ?? null,
      profile_completion: pre ? 100 : 15,
      created_at: now,
      updated_at: now,
    },
  };

  if (pre) {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(payload));
  }
  return payload;
}

function readLocalSkills(user: MockUser | null): StudentSkillRow[] {
  if (!user) return [];
  try {
    const raw = localStorage.getItem(SKILLS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StudentSkillRow[];
      if (parsed.length > 0 && parsed[0].user_id === user.id) return parsed;
    }
  } catch {
    // ignore
  }
  const demo = DEMO_USERS.find((d) => d.email.toLowerCase() === user.email.toLowerCase());
  const seedSkills = demo?.prefilledProfile?.skills;
  if (!seedSkills) return [];

  const now = new Date().toISOString();
  const seed = seedSkills.map((skill_name, i) => ({
    id: `seed-sk-${i}`,
    user_id: user.id,
    skill_name,
    proficiency: 'intermediate',
    created_at: now,
  }));
  localStorage.setItem(SKILLS_STORAGE_KEY, JSON.stringify(seed));
  return seed;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<MockUser | null>(null);
  const [profile, setProfile] = useState<ProfileRow | null>(null);
  const [studentProfile, setStudentProfile] = useState<StudentProfileRow | null>(null);
  const [skills, setSkills] = useState<StudentSkillRow[]>([]);
  const [loading, setLoading] = useState(true);

  const syncFromStorage = (activeUser: MockUser | null) => {
    setUser(activeUser);
    if (!activeUser) {
      setProfile(null);
      setStudentProfile(null);
      setSkills([]);
      return;
    }
    const localProf = readLocalProfile(activeUser);
    setProfile(localProf?.profile ?? null);
    setStudentProfile(localProf?.studentProfile ?? null);
    setSkills(readLocalSkills(activeUser));
  };

  useEffect(() => {
    const stored = getStoredUser();
    syncFromStorage(stored);
    setLoading(false);
  }, []);

  const login = (email: string, password: string) => {
    const res = loginWithMockAuth(email, password);
    if (res.error || !res.user) {
      return { ok: false, error: res.error || 'Incorrect email or password.' };
    }
    syncFromStorage(res.user);
    return { ok: true, role: res.user.role };
  };

  const register = (
    name: string,
    email: string,
    password: string,
    role: 'student' | 'employer' = 'student',
    phone?: string
  ) => {
    const res = registerWithMockAuth(name, email, password, role, phone);
    if (res.error || !res.user) {
      return { ok: false, error: res.error || 'Registration failed' };
    }

    localStorage.removeItem(PROFILE_STORAGE_KEY);
    localStorage.removeItem(SKILLS_STORAGE_KEY);
    const now = new Date().toISOString();

    if (role === 'employer') {
      localStorage.setItem(
        'opportia_employer_profile',
        JSON.stringify({
          company_name: res.user.name,
          website: '',
          industry: 'Technology & Services',
          location: 'India',
          description: `${res.user.name} recruits verified student talent on OPPORTIA.`,
          contact_email: res.user.email,
        })
      );
    }

    const initialPayload: LocalProfilePayload = {
      profile: {
        id: res.user.id,
        role: res.user.role,
        full_name: res.user.name,
        email: res.user.email,
        phone: phone?.trim() || null,
        avatar_url: null,
        onboarding_completed: role !== 'student',
        created_at: now,
        updated_at: now,
      },
      studentProfile: {
        id: `sp-${res.user.id}`,
        user_id: res.user.id,
        tenth_board: null,
        tenth_school: null,
        tenth_year: null,
        tenth_marks: null,
        twelfth_board: null,
        twelfth_school: null,
        twelfth_year: null,
        twelfth_stream: null,
        twelfth_marks: null,
        education_level: null,
        stream: null,
        institution: null,
        course: null,
        academic_year: null,
        graduation_year: null,
        marks_type: 'percentage',
        marks_percentage: null,
        cgpa: null,
        family_income: null,
        family_size: null,
        first_graduate: null,
        parent_occupation: null,
        category: 'prefer_not_to_say',
        has_disability: null,
        location: null,
        state: null,
        career_goal: null,
        preferred_categories: [],
        preferred_location: null,
        preferred_mode: 'hybrid',
        income_bracket: 'prefer_not_to_say',
        social_category: 'prefer_not_to_say',
        gender: 'prefer_not_to_say',
        date_of_birth: null,
        profile_completion: 10,
        created_at: now,
        updated_at: now,
      },
    };
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(initialPayload));
    syncFromStorage(res.user);
    return { ok: true, role: res.user.role };
  };

  const refreshUserData = async () => {
    syncFromStorage(getStoredUser());
  };

  const signOut = async () => {
    logoutMockAuth();
    syncFromStorage(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        studentProfile,
        skills,
        role: user?.role ?? 'student',
        loading,
        login,
        register,
        refreshUserData,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
